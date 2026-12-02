import { prisma } from "./prisma";

export interface EmailMessage {
  to: string;
  fromName: string;
  fromEmail: string;
  replyTo: string;
  subject: string;
  html: string;
}

export interface EmailSendResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}

export interface EmailProvider {
  name: string;
  send(message: EmailMessage): Promise<EmailSendResult>;
}

/**
 * Mock Email Adapter for Local & Testnet Development
 * Logs delivery metadata without contacting external mail servers.
 */
export class MockEmailProvider implements EmailProvider {
  public name = "mock";

  async send(message: EmailMessage): Promise<EmailSendResult> {
    const messageId = `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    console.log(
      `[MOCK EMAIL] ID=${messageId} From="${message.fromName} <${message.fromEmail}>" To="${message.to}" Subject="${message.subject}"`
    );
    return { ok: true, messageId };
  }
}

/**
 * Env-Configured SMTP / HTTP Relay Adapter (Brevo / SendGrid / Amazon SES)
 * Reads credentials strictly from process.env (never hardcoded).
 */
export class SmtpEmailProvider implements EmailProvider {
  public name = "smtp";

  async send(message: EmailMessage): Promise<EmailSendResult> {
    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const webhookUrl = process.env.SMTP_RELAY_WEBHOOK_URL;

    if (!host || !user || !pass) {
      return {
        ok: false,
        error: "SMTP credentials missing in .env (SMTP_HOST, SMTP_USER, SMTP_PASS).",
      };
    }

    if (webhookUrl) {
      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${pass}`,
          },
          body: JSON.stringify(message),
        });
        if (!res.ok) {
          return { ok: false, error: `Relay responded HTTP ${res.status}` };
        }
        return { ok: true, messageId: `smtp_relay_${Date.now()}` };
      } catch (err: any) {
        return { ok: false, error: err?.message || "SMTP relay dispatch failed" };
      }
    }

    return {
      ok: false,
      error: "SMTP adapter configured without SMTP_RELAY_WEBHOOK_URL transport.",
    };
  }
}

export function getEmailProvider(): EmailProvider {
  if (process.env.EMAIL_PROVIDER === "smtp") {
    return new SmtpEmailProvider();
  }
  return new MockEmailProvider();
}

const PERSONAL_WEBMAIL_DOMAINS = [
  "@gmail.com",
  "@yahoo.com",
  "@outlook.com",
  "@hotmail.com",
  "@icloud.com",
  "@live.com",
];

const PROHIBITED_PROFIT_CLAIMS = [
  "guaranteed profit",
  "guaranteed return",
  "guaranteed returns",
  "guaranteed income",
  "risk-free profit",
  "risk free profit",
  "risk-free return",
  "risk free return",
  "100% profit",
  "100% return",
  "no risk return",
  "double your money",
];

export function validateEmailSafety(input: {
  fromEmail: string;
  subject: string;
  bodyHtml: string;
}): { valid: boolean; error?: string } {
  const fromLower = (input.fromEmail || "").trim().toLowerCase();
  const subjectLower = (input.subject || "").trim().toLowerCase();
  const bodyLower = (input.bodyHtml || "").trim().toLowerCase();

  if (!fromLower || !fromLower.includes("@")) {
    return { valid: false, error: "A valid sender From email address is required." };
  }

  for (const domain of PERSONAL_WEBMAIL_DOMAINS) {
    if (fromLower.endsWith(domain)) {
      return {
        valid: false,
        error: `Sending bulk campaigns from personal webmail (${domain}) is blocked to avoid spam suspension. Use your verified domain sender such as support@xrvnetwork.com (users with Gmail addresses will still receive your emails).`,
      };
    }
  }

  if (!subjectLower) {
    return { valid: false, error: "Email subject is required." };
  }

  if (!bodyLower) {
    return { valid: false, error: "Email message body is required." };
  }

  const combinedText = `${subjectLower} ${bodyLower}`;
  for (const phrase of PROHIBITED_PROFIT_CLAIMS) {
    if (combinedText.includes(phrase)) {
      return {
        valid: false,
        error: `Blocked by compliance filter: Message cannot promise guaranteed profits or returns ("${phrase}").`,
      };
    }
  }

  return { valid: true };
}

export function applyPersonalization(
  text: string,
  firstName?: string | null,
  fallbackFirstName = "there"
): string {
  const cleaned = (firstName || "").trim();
  const resolved = cleaned ? cleaned.split(/\s+/)[0] : fallbackFirstName || "there";
  return text.replace(/\{\{\s*first_name\s*\}\}/gi, resolved);
}

export function renderPromotionalEmailHtml(params: {
  subject: string;
  bodyHtml: string;
  fromName: string;
  ctaText?: string | null;
  ctaUrl?: string | null;
  firstName?: string | null;
  fallbackFirstName?: string;
  unsubscribeToken: string;
  baseUrl?: string;
}): { subject: string; html: string } {
  const fallback = params.fallbackFirstName || "there";
  const resolvedSubject = applyPersonalization(params.subject, params.firstName, fallback);
  const resolvedBody = applyPersonalization(params.bodyHtml, params.firstName, fallback);
  const baseUrl = params.baseUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${encodeURIComponent(params.unsubscribeToken)}`;

  const ctaSection =
    params.ctaText && params.ctaUrl
      ? `<div style="margin: 28px 0; text-align: center;">
           <a href="${params.ctaUrl}" target="_blank" rel="noopener noreferrer"
              style="display: inline-block; padding: 14px 28px; background: linear-gradient(90deg, #2563eb, #8b5cf6); color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; border-radius: 12px;">
             ${params.ctaText}
           </a>
         </div>`
      : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${resolvedSubject}</title>
</head>
<body style="margin:0; padding:0; background-color:#060913; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color:#e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#060913; padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px; background-color:#0b1120; border:1px solid #1e293b; border-radius:20px; overflow:hidden;">
          <tr>
            <td style="padding:24px 28px; background:linear-gradient(135deg, #0b1120 0%, #131d38 100%); border-bottom:1px solid #1e293b;">
              <div style="font-size:18px; font-weight:900; letter-spacing:1px; color:#ffffff;">
                XRV <span style="color:#38bdf8;">NETWORK</span>
              </div>
              <div style="font-size:11px; color:#94a3b8; margin-top:4px; text-transform:uppercase; letter-spacing:1px;">
                ${params.fromName}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px; font-size:15px; line-height:1.65; color:#e2e8f0;">
              ${resolvedBody}
              ${ctaSection}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px; background-color:#060913; border-top:1px solid #1e293b; font-size:12px; color:#64748b; line-height:1.6;">
              <p style="margin:0 0 8px 0; color:#94a3b8; font-weight:600;">
                Digital asset prices can change. No profit is promised.
              </p>
              <p style="margin:0;">
                You received this message because you opted into XRV Network updates.
                <a href="${unsubscribeUrl}" style="color:#38bdf8; text-decoration:underline;">
                  Unsubscribe from marketing emails
                </a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject: resolvedSubject, html };
}

export async function ensureUserEmailPreference(userId: string) {
  const existing = await prisma.crmEmailPreference.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.crmEmailPreference.create({
    data: {
      userId,
      marketingOptIn: true,
      isUnsubscribed: false,
      isBounced: false,
    },
  });
}

export async function evaluateUserEmailEligibility(userId: string): Promise<{
  eligible: boolean;
  skipReason?: "BLOCKED" | "UNVERIFIED" | "BOUNCED" | "UNSUBSCRIBED" | "OPTED_OUT";
  preference: Awaited<ReturnType<typeof ensureUserEmailPreference>>;
  user: { id: string; email: string; fullName: string; isEmailVerified: boolean } | null;
}> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, fullName: true, isEmailVerified: true },
  });

  const preference = await ensureUserEmailPreference(userId);
  if (!user) {
    return { eligible: false, skipReason: "UNVERIFIED", preference, user: null };
  }

  const blocked = await prisma.userRestriction.findFirst({
    where: { userId, isActive: true, type: { in: ["BLOCK", "SUSPEND"] } },
  });
  if (blocked) {
    return { eligible: false, skipReason: "BLOCKED", preference, user };
  }

  if (!user.isEmailVerified) {
    return { eligible: false, skipReason: "UNVERIFIED", preference, user };
  }

  if (preference.isBounced) {
    return { eligible: false, skipReason: "BOUNCED", preference, user };
  }

  if (preference.isUnsubscribed) {
    return { eligible: false, skipReason: "UNSUBSCRIBED", preference, user };
  }

  if (!preference.marketingOptIn) {
    return { eligible: false, skipReason: "OPTED_OUT", preference, user };
  }

  return { eligible: true, preference, user };
}

export async function evaluateAndQueueCampaign(params: {
  campaignId: string;
  targetUserIds: string[];
  simulatedExtraRecipients?: number;
}) {
  const uniqueUserIds = Array.from(new Set(params.targetUserIds));
  let skippedCount = 0;

  for (const userId of uniqueUserIds) {
    const check = await evaluateUserEmailEligibility(userId);
    if (!check.user) continue;

    // Idempotent upsert keyed on (campaignId, userId)
    await prisma.crmEmailDelivery.upsert({
      where: {
        campaignId_userId: {
          campaignId: params.campaignId,
          userId,
        },
      },
      create: {
        campaignId: params.campaignId,
        userId,
        email: check.user.email,
        status: check.eligible ? "QUEUED" : "SKIPPED",
        skipReason: check.skipReason || null,
      },
      update: {}, // Never re-queue or duplicate an existing delivery row
    });

    if (!check.eligible) {
      skippedCount++;
    }
  }

  const extraCount = Math.max(0, params.simulatedExtraRecipients || 0);
  const totalTargeted = uniqueUserIds.length + extraCount;
  const requiresApproval = totalTargeted > 500;

  const existingCampaign = await prisma.crmEmailCampaign.findUnique({
    where: { id: params.campaignId },
  });

  const nextStatus = requiresApproval
    ? "PENDING_APPROVAL"
    : existingCampaign?.scheduledAt
    ? "SCHEDULED"
    : "SENDING";

  const updated = await prisma.crmEmailCampaign.update({
    where: { id: params.campaignId },
    data: {
      recipientCount: totalTargeted,
      skippedCount,
      requiresApproval,
      status: nextStatus,
    },
  });

  return updated;
}

const BATCH_SIZE = 20;
const MAX_RETRIES = 3;

export async function dispatchCampaignBatches(campaignId: string, baseUrl?: string) {
  const campaign = await prisma.crmEmailCampaign.findUnique({
    where: { id: campaignId },
  });
  if (!campaign) {
    throw new Error("Campaign not found");
  }

  if (campaign.requiresApproval && !campaign.approvedByAdminId) {
    throw new Error("Campaign exceeding 500 recipients requires approval by a second admin before sending.");
  }

  const provider = getEmailProvider();
  let newlySent = 0;
  let newlyFailed = 0;

  // Process QUEUED items in deterministic batches (idempotent against re-runs)
  while (true) {
    const batch = await prisma.crmEmailDelivery.findMany({
      where: { campaignId, status: "QUEUED" },
      take: BATCH_SIZE,
    });

    if (batch.length === 0) break;

    for (const delivery of batch) {
      // Re-verify no duplicate dispatch and check live preference
      const freshCheck = await evaluateUserEmailEligibility(delivery.userId);
      if (!freshCheck.eligible || !freshCheck.user) {
        await prisma.crmEmailDelivery.update({
          where: { id: delivery.id },
          data: { status: "SKIPPED", skipReason: freshCheck.skipReason || "OPTED_OUT" },
        });
        continue;
      }

      const rendered = renderPromotionalEmailHtml({
        subject: campaign.subject,
        bodyHtml: campaign.bodyHtml,
        fromName: campaign.fromName,
        ctaText: campaign.ctaText,
        ctaUrl: campaign.ctaUrl,
        firstName: freshCheck.user.fullName,
        fallbackFirstName: campaign.fallbackFirstName,
        unsubscribeToken: freshCheck.preference.unsubscribeToken,
        baseUrl,
      });

      let result: EmailSendResult = { ok: false, error: "Not attempted" };
      let attempts = delivery.attempts;

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        attempts++;
        result = await provider.send({
          to: freshCheck.user.email,
          fromName: campaign.fromName,
          fromEmail: campaign.fromEmail,
          replyTo: campaign.replyTo,
          subject: rendered.subject,
          html: rendered.html,
        });
        if (result.ok) break;
      }

      if (result.ok) {
        newlySent++;
        await prisma.crmEmailDelivery.update({
          where: { id: delivery.id },
          data: {
            status: "SENT",
            attempts,
            sentAt: new Date(),
          },
        });
      } else {
        newlyFailed++;
        await prisma.crmEmailDelivery.update({
          where: { id: delivery.id },
          data: {
            status: "FAILED",
            attempts,
            errorMessage: result.error || "Unknown transport failure",
          },
        });
      }
    }
  }

  const allDeliveries = await prisma.crmEmailDelivery.findMany({
    where: { campaignId },
    select: { status: true },
  });

  const totalSent = allDeliveries.filter((d) => ["SENT", "OPENED", "CLICKED"].includes(d.status)).length;
  const totalSkipped = allDeliveries.filter((d) => d.status === "SKIPPED").length;
  const totalFailed = allDeliveries.filter((d) => d.status === "FAILED").length;
  const totalOpened = allDeliveries.filter((d) => ["OPENED", "CLICKED"].includes(d.status)).length;
  const totalClicked = allDeliveries.filter((d) => d.status === "CLICKED").length;

  const updatedCampaign = await prisma.crmEmailCampaign.update({
    where: { id: campaignId },
    data: {
      status: totalFailed > 0 && totalSent === 0 ? "FAILED" : "SENT",
      sentCount: totalSent,
      skippedCount: totalSkipped,
      failedCount: totalFailed,
      openedCount: totalOpened,
      clickedCount: totalClicked,
    },
  });

  return { campaign: updatedCampaign, newlySent, newlyFailed };
}
