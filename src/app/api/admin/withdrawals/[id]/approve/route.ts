import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("APPROVE_WITHDRAWALS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { reason } = await req.json();

    // Check Global Kill Switch
    const killSwitches = await prisma.systemKillSwitch.findUnique({
      where: { id: "global_kill_switches" },
    });

    if (killSwitches?.withdrawalsPaused) {
      return NextResponse.json(
        { error: "Action Blocked: Global Withdrawal Kill Switch is actively engaged." },
        { status: 403 }
      );
    }

    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!withdrawal) {
      return NextResponse.json({ error: "Withdrawal request not found" }, { status: 404 });
    }

    const amountUsdt = Number(withdrawal.amountMinor) / 1000000;

    // TIER 3 (> 5,000 USDT): Dual Maker-Checker
    if (amountUsdt > 5000) {
      if (!withdrawal.approvedBy1Id) {
        // Step 1: First Admin (Maker)
        const updated = await prisma.withdrawalRequest.update({
          where: { id: params.id },
          data: {
            approvedBy1Id: authCheck.admin.id,
            status: "PENDING_MAKER_CHECKER",
          },
        });

        await logAdminAction({
          adminId: authCheck.admin.id,
          action: "WITHDRAWAL_APPROVED_MAKER",
          targetResource: "WITHDRAWAL",
          targetId: params.id,
          reason: reason || "Tier 3 large withdrawal approved by Maker admin",
          ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
        });

        return NextResponse.json({
          success: true,
          message: "Tier 3 Maker approval logged. Awaiting second administrator (Checker) confirmation.",
          withdrawal: updated,
        });
      } else {
        // Step 2: Second Admin (Checker)
        if (withdrawal.approvedBy1Id === authCheck.admin.id) {
          return NextResponse.json(
            {
              error:
                "Maker-Checker Security Violation: The second approval must be performed by a different administrator.",
            },
            { status: 403 }
          );
        }

        const updated = await prisma.withdrawalRequest.update({
          where: { id: params.id },
          data: {
            approvedBy2Id: authCheck.admin.id,
            status: "APPROVED",
            txHash: `0xmock_bsc_tx_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          },
        });

        await logAdminAction({
          adminId: authCheck.admin.id,
          action: "WITHDRAWAL_APPROVED_CHECKER_FINAL",
          targetResource: "WITHDRAWAL",
          targetId: params.id,
          reason: reason || "Tier 3 large withdrawal final Checker approval",
          ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
        });

        return NextResponse.json({
          success: true,
          message: "Tier 3 Maker-Checker fully verified! Withdrawal approved and queued for broadcast.",
          withdrawal: updated,
        });
      }
    }

    // TIER 1 & TIER 2: Single Admin Approval
    const updated = await prisma.withdrawalRequest.update({
      where: { id: params.id },
      data: {
        approvedBy1Id: authCheck.admin.id,
        status: "APPROVED",
        txHash: `0xmock_bsc_tx_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "WITHDRAWAL_APPROVED_SINGLE",
      targetResource: "WITHDRAWAL",
      targetId: params.id,
      reason: reason || "Standard withdrawal approved",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({
      success: true,
      message: "Withdrawal approved successfully.",
      withdrawal: updated,
    });
  } catch (error) {
    console.error("Withdrawal approval error:", error);
    return NextResponse.json({ error: "Failed to approve withdrawal" }, { status: 500 });
  }
}
