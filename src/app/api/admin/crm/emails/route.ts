import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission, maskEmail } from "@/lib/rbac";
import {
  validateEmailSafety,
  renderPromotionalEmailHtml,
  getEmailProvider,
  ensureUserEmailPreference,
  evaluateAndQueueCampaign,
  dispatchCampaignBatches,
} from "@/lib/email-provider";

async function resolveSegmentUserIds(segmentId: string): Promise<string[]> {
  const segment = await prisma.crmSegment.findUnique({ where: { id: segmentId } });
  if (!segment) return [];

  let criteria: Record<string, any> = {};
  try {
    criteria = JSON.parse(segment.filterCriteria || "{}");
  } catch {
    criteria = {};
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      kycStatus: true,
      updatedAt: true,
      tradeOrders: { select: { amountUsdtMinor: true } },
    },
  });

  const matched = users.filter((u) => {
    if (criteria.kycStatus && u.kycStatus !== criteria.kycStatus) return false;
    if (typeof criteria.maxTrades === "number" && u.tradeOrders.length > criteria.maxTrades) {
      return false;
    }
    if (typeof criteria.minVolume === "number") {
      const volUsdt = u.tradeOrders.reduce(
        (sum, o) => sum + Number(o.amountUsdtMinor) / 1_000_000,
        0
      );
      if (volUsdt < criteria.minVolume) return false;
    }
    if (typeof criteria.inactiveDays === "number") {
      const cutoff = Date.now() - criteria.inactiveDays * 24 * 60 * 60 * 1000;
      if (new Date(u.updatedAt).getTime() > cutoff) return false;
    }
    return true;
  });

  return matched.map((u) => u.id);
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const canViewPii = hasPermission(auth.admin.role, "CRM_VIEW_PII");

  try {
    const [campaigns, users, segments, activeBans] = await Promise.all([
      prisma.crmEmailCampaign.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.user.findMany({
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          kycStatus: true,
          isEmailVerified: true,
          updatedAt: true,
          tradeOrders: { select: { amountUsdtMinor: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.crmSegment.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.userRestriction.findMany({
        where: { isActive: true, type: { in: ["BLOCK", "SUSPEND"] } },
        select: { userId: true },
      }),
    ]);

    const blockedSet = new Set(activeBans.map((b) => b.userId));

    // Ensure every user has a CrmEmailPreference record
    const existingPrefs = await prisma.crmEmailPreference.findMany();
    const prefMap = new Map(existingPrefs.map((p) => [p.userId, p]));

    const userRows = await Promise.all(
      users.map(async (u) => {
        let pref = prefMap.get(u.id);
        if (!pref) {
          pref = await ensureUserEmailPreference(u.id);
        }
        const isBlocked = blockedSet.has(u.id);
        const isEligible =
          Boolean(u.isEmailVerified) &&
          !isBlocked &&
          !pref.isBounced &&
          !pref.isUnsubscribed &&
          Boolean(pref.marketingOptIn);

        let skipReason: string | null = null;
        if (isBlocked) skipReason = "BLOCKED";
        else if (!u.isEmailVerified) skipReason = "UNVERIFIED";
        else if (pref.isBounced) skipReason = "BOUNCED";
        else if (pref.isUnsubscribed) skipReason = "UNSUBSCRIBED";
        else if (!pref.marketingOptIn) skipReason = "OPTED_OUT";

        const tradeVolume = u.tradeOrders.reduce(
          (sum, o) => sum + Number(o.amountUsdtMinor) / 1_000_000,
          0
        );

        return {
          id: u.id,
          fullName: u.fullName,
          email: canViewPii ? u.email : maskEmail(u.email),
          role: u.role,
          kycStatus: u.kycStatus,
          isEmailVerified: u.isEmailVerified,
          marketingOptIn: pref.marketingOptIn,
          isUnsubscribed: pref.isUnsubscribed,
          isBounced: pref.isBounced,
          isBlocked,
          isEligible,
          skipReason,
          tradeVolume,
          tradesCount: u.tradeOrders.length,
          updatedAt: u.updatedAt,
        };
      })
    );

    const segmentUserMap: Record<string, string[]> = {};
    for (const seg of segments) {
      segmentUserMap[seg.id] = await resolveSegmentUserIds(seg.id);
    }

    return NextResponse.json({
      campaigns,
      users: userRows,
      segments,
      segmentUserMap,
      adminEmail: auth.admin.email,
      adminName: auth.admin.fullName,
      adminId: auth.admin.id,
      providerMode: process.env.EMAIL_PROVIDER === "smtp" ? "smtp" : "mock",
    });
  } catch (err: any) {
    console.error("CRM Emails GET Error:", err);
    return NextResponse.json({ error: "Failed to load email campaign center" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const {
      action, // SEND_TEST | CREATE_CAMPAIGN
      subject = "",
      bodyHtml = "",
      fromName = "XRV Network",
      fromEmail = "support@xrvnetwork.com",
      replyTo = "support@xrvnetwork.com",
      ctaText = "",
      ctaUrl = "",
      fallbackFirstName = "there",
      targetType = "ALL", // SINGLE | SELECTED | SEGMENT | ALL
      userIds = [],
      segmentId = null,
      scheduledAt = null,
      simulatedExtraRecipients = 0,
    } = body;

    // 1. Validate compliance safety rules (domain check & no guaranteed profit claims)
    const validation = validateEmailSafety({ fromEmail, subject, bodyHtml });
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const origin =
      req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    // 2. Test Email Action
    if (action === "SEND_TEST") {
      const adminPref = await ensureUserEmailPreference(auth.admin.id);
      const rendered = renderPromotionalEmailHtml({
        subject,
        bodyHtml,
        fromName,
        ctaText,
        ctaUrl,
        firstName: auth.admin.fullName,
        fallbackFirstName,
        unsubscribeToken: adminPref.unsubscribeToken,
        baseUrl: origin,
      });

      const provider = getEmailProvider();
      const sendRes = await provider.send({
        to: auth.admin.email,
        fromName,
        fromEmail,
        replyTo,
        subject: `[TEST] ${rendered.subject}`,
        html: rendered.html,
      });

      if (!sendRes.ok) {
        return NextResponse.json({ error: sendRes.error || "Test send failed" }, { status: 500 });
      }

      await prisma.adminAuditLog.create({
        data: {
          adminId: auth.admin.id,
          action: "CRM_EMAIL_TEST_SENT",
          targetResource: "CRM_EMAIL_CAMPAIGN",
          targetId: auth.admin.id,
          reason: `Test email sent to ${auth.admin.email} | Subject: ${subject}`,
          ipAddress,
        },
      });

      return NextResponse.json({
        success: true,
        sentTo: auth.admin.email,
        messageId: sendRes.messageId,
        previewHtml: rendered.html,
      });
    }

    // 3. Campaign Creation & Dispatch Action
    if (action === "CREATE_CAMPAIGN") {
      let resolvedTargetIds: string[] = [];

      if (targetType === "SINGLE" || targetType === "SELECTED") {
        resolvedTargetIds = Array.isArray(userIds) ? userIds.filter(Boolean) : [];
      } else if (targetType === "SEGMENT" && segmentId) {
        resolvedTargetIds = await resolveSegmentUserIds(segmentId);
      } else {
        const allUsers = await prisma.user.findMany({ select: { id: true } });
        resolvedTargetIds = allUsers.map((u) => u.id);
      }

      if (resolvedTargetIds.length === 0 && !simulatedExtraRecipients) {
        return NextResponse.json(
          { error: "No target users found for the selected audience." },
          { status: 400 }
        );
      }

      const campaign = await prisma.crmEmailCampaign.create({
        data: {
          subject: subject.trim(),
          bodyHtml,
          fromName: fromName.trim() || "XRV Network",
          fromEmail: fromEmail.trim(),
          replyTo: (replyTo || fromEmail).trim(),
          ctaText: ctaText?.trim() || null,
          ctaUrl: ctaUrl?.trim() || null,
          fallbackFirstName: fallbackFirstName?.trim() || "there",
          targetType,
          segmentId: segmentId || null,
          scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
          createdByAdminId: auth.admin.id,
          status: "DRAFT",
        },
      });

      const queuedCampaign = await evaluateAndQueueCampaign({
        campaignId: campaign.id,
        targetUserIds: resolvedTargetIds,
        simulatedExtraRecipients: Number(simulatedExtraRecipients) || 0,
      });

      let finalCampaign = queuedCampaign;
      if (!queuedCampaign.requiresApproval && !queuedCampaign.scheduledAt) {
        const dispatchRes = await dispatchCampaignBatches(campaign.id, origin);
        finalCampaign = dispatchRes.campaign;
      }

      await prisma.adminAuditLog.create({
        data: {
          adminId: auth.admin.id,
          action: "CRM_EMAIL_CAMPAIGN_SENT",
          targetResource: "CRM_EMAIL_CAMPAIGN",
          targetId: campaign.id,
          reason: `Subject: ${subject} | Recipients: ${finalCampaign.recipientCount} | Status: ${finalCampaign.status}`,
          ipAddress,
          afterState: JSON.stringify({
            status: finalCampaign.status,
            recipientCount: finalCampaign.recipientCount,
            sentCount: finalCampaign.sentCount,
            skippedCount: finalCampaign.skippedCount,
          }),
        },
      });

      return NextResponse.json({ success: true, campaign: finalCampaign });
    }

    return NextResponse.json({ error: "Unsupported email action" }, { status: 400 });
  } catch (err: any) {
    console.error("CRM Emails POST Error:", err);
    return NextResponse.json({ error: err?.message || "Failed to send email" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { action, campaignId } = body;

    if (action !== "APPROVE_CAMPAIGN" || !campaignId) {
      return NextResponse.json({ error: "campaignId and APPROVE_CAMPAIGN required" }, { status: 400 });
    }

    const campaign = await prisma.crmEmailCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    if (campaign.status !== "PENDING_APPROVAL") {
      return NextResponse.json({ error: "Campaign is not awaiting approval" }, { status: 400 });
    }

    // Maker-Checker rule: 2nd admin cannot be the creator
    if (campaign.createdByAdminId === auth.admin.id) {
      return NextResponse.json(
        { error: "A second distinct administrator must approve campaigns exceeding 500 recipients." },
        { status: 403 }
      );
    }

    await prisma.crmEmailCampaign.update({
      where: { id: campaignId },
      data: { approvedByAdminId: auth.admin.id },
    });

    const origin =
      req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const dispatchRes = await dispatchCampaignBatches(campaignId, origin);

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    await prisma.adminAuditLog.create({
      data: {
        adminId: auth.admin.id,
        action: "CRM_EMAIL_CAMPAIGN_APPROVED",
        targetResource: "CRM_EMAIL_CAMPAIGN",
        targetId: campaignId,
        reason: `2nd-admin approval for >500 recipient campaign: ${campaign.subject}`,
        ipAddress,
        afterState: JSON.stringify({
          approvedByAdminId: auth.admin.id,
          sentCount: dispatchRes.campaign.sentCount,
        }),
      },
    });

    return NextResponse.json({ success: true, campaign: dispatchRes.campaign });
  } catch (err: any) {
    console.error("CRM Emails PATCH Error:", err);
    return NextResponse.json({ error: err?.message || "Approval failed" }, { status: 500 });
  }
}
