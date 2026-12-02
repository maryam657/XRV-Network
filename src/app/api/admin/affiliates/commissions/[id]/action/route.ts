import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_AFFILIATES");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { action, reason } = await req.json();

    if (!["APPROVE_PAYOUT", "REVERSE"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (!reason || !reason.trim()) {
      return NextResponse.json(
        { error: "Administrative reason is required for commission moderation" },
        { status: 400 }
      );
    }

    const commission = await prisma.affiliateCommission.findUnique({
      where: { id: params.id },
      include: { affiliate: true, deal: true },
    });

    if (!commission) {
      return NextResponse.json({ error: "Commission record not found" }, { status: 404 });
    }

    const updated = await prisma.affiliateCommission.update({
      where: { id: params.id },
      data: {
        isPaid: action === "APPROVE_PAYOUT",
        isReversed: action === "REVERSE",
      },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: action === "APPROVE_PAYOUT" ? "AFFILIATE_COMMISSION_APPROVED" : "AFFILIATE_COMMISSION_REVERSED",
      targetResource: "AFFILIATE_COMMISSION",
      targetId: params.id,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { isPaid: commission.isPaid, isReversed: commission.isReversed },
      afterState: { isPaid: updated.isPaid, isReversed: updated.isReversed },
    });

    return NextResponse.json({
      success: true,
      message: `Commission record successfully updated: ${action}`,
    });
  } catch (error) {
    console.error("Commission action error:", error);
    return NextResponse.json({ error: "Failed to update commission" }, { status: 500 });
  }
}
