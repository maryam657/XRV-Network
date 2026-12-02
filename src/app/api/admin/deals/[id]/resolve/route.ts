import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("RESOLVE_DEALS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { resolution, reason } = await req.json();

    if (!["COMPLETE", "REFUND"].includes(resolution)) {
      return NextResponse.json(
        { error: "Invalid resolution. Must be COMPLETE or REFUND" },
        { status: 400 }
      );
    }

    if (!reason || !reason.trim()) {
      return NextResponse.json(
        { error: "Detailed administrative justification is required for escrow settlement" },
        { status: 400 }
      );
    }

    const deal = await prisma.deal.findUnique({
      where: { id: params.id },
      include: {
        buyer: true,
        seller: true,
        commissions: true,
      },
    });

    if (!deal) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }

    const newStatus = resolution === "COMPLETE" ? "DEAL_COMPLETED" : "CANCELLED_REFUNDED";

    // Perform Escrow Ledger Settlement inside transactional boundary
    await prisma.$transaction(async (tx) => {
      // 1. Update deal status
      await tx.deal.update({
        where: { id: params.id },
        data: { status: newStatus },
      });

      // 2. Handle Affiliate Commissions: if refunding, reverse commissions
      if (resolution === "REFUND") {
        await tx.affiliateCommission.updateMany({
          where: { dealId: params.id },
          data: { isReversed: true, isPaid: false },
        });
      } else if (resolution === "COMPLETE") {
        await tx.affiliateCommission.updateMany({
          where: { dealId: params.id },
          data: { isPaid: true },
        });
      }
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: resolution === "COMPLETE" ? "DEAL_RESOLVED_COMPLETED" : "DEAL_RESOLVED_REFUNDED",
      targetResource: "DEAL",
      targetId: params.id,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { status: deal.status },
      afterState: { status: newStatus },
    });

    return NextResponse.json({
      success: true,
      message: `Deal #${deal.dealNumber} successfully resolved to ${newStatus}.`,
    });
  } catch (error) {
    console.error("Deal resolve error:", error);
    return NextResponse.json({ error: "Failed to resolve deal" }, { status: 500 });
  }
}
