import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission, maskEmail } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_RESTRICT");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status"); // PENDING, UNDER_REVIEW, APPROVED_LIFTED, REJECTED
  const canViewPii = hasPermission(auth.admin.role, "CRM_VIEW_PII");

  try {
    const where: any = {};
    if (status && status !== "ALL") where.status = status;

    const appeals = await prisma.userAppeal.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const userIds = appeals.map((a) => a.userId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, fullName: true, email: true, kycStatus: true },
    });
    const userMap = new Map(users.map((u) => [u.id, u]));

    const formatted = appeals.map((a) => {
      const u = userMap.get(a.userId);
      return {
        ...a,
        userName: u ? u.fullName : "Unknown User",
        userEmail: u ? (canViewPii ? u.email : maskEmail(u.email)) : null,
        kycStatus: u?.kycStatus || "NOT_SUBMITTED",
      };
    });

    return NextResponse.json({ appeals: formatted });
  } catch (err: any) {
    console.error("Fetch Appeals Error:", err);
    return NextResponse.json({ error: "Failed to fetch appeals" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, restrictionId, subject, explanation } = body;

    if (!userId || !subject || !explanation) {
      return NextResponse.json({ error: "userId, subject, and explanation are required" }, { status: 400 });
    }

    const appeal = await prisma.userAppeal.create({
      data: {
        userId,
        restrictionId,
        subject,
        explanation,
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true, appeal });
  } catch (err: any) {
    console.error("Create Appeal Error:", err);
    return NextResponse.json({ error: "Failed to submit appeal" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_RESTRICT");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { appealId, decision, reviewNote } = body; // decision: "APPROVE_LIFT" or "REJECT"

    if (!appealId || !decision) {
      return NextResponse.json({ error: "appealId and decision are required" }, { status: 400 });
    }

    const appeal = await prisma.userAppeal.findUnique({
      where: { id: appealId },
    });

    if (!appeal) {
      return NextResponse.json({ error: "Appeal not found" }, { status: 404 });
    }

    const newStatus = decision === "APPROVE_LIFT" ? "APPROVED_LIFTED" : "REJECTED";

    const updated = await prisma.userAppeal.update({
      where: { id: appealId },
      data: {
        status: newStatus,
        reviewerAdminId: auth.admin.id,
        reviewNote: reviewNote || (decision === "APPROVE_LIFT" ? "Appeal accepted; restrictions lifted." : "Appeal declined."),
      },
    });

    // If approved, automatically lift the associated restriction
    if (decision === "APPROVE_LIFT" && appeal.restrictionId) {
      await prisma.userRestriction.update({
        where: { id: appeal.restrictionId },
        data: {
          isActive: false,
          liftedByAdminId: auth.admin.id,
          liftedAt: new Date(),
          liftReason: `Lifted via approved appeal: ${appealId}`,
        },
      }).catch(() => null);
    }

    // Audit Log
    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    await prisma.adminAuditLog.create({
      data: {
        adminId: auth.admin.id,
        action: `APPEAL_DECISION_${decision}`,
        targetResource: "USER_APPEAL",
        targetId: appealId,
        reason: reviewNote || `Appeal decision: ${decision}`,
        ipAddress,
        beforeState: JSON.stringify({ status: appeal.status }),
        afterState: JSON.stringify({ status: newStatus }),
      },
    });

    return NextResponse.json({ success: true, appeal: updated });
  } catch (err: any) {
    console.error("Resolve Appeal Error:", err);
    return NextResponse.json({ error: "Failed to resolve appeal" }, { status: 500 });
  }
}
