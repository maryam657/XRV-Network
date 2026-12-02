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

    if (!reason || !reason.trim()) {
      return NextResponse.json(
        { error: "Administrative reason is strictly required to reject a withdrawal" },
        { status: 400 }
      );
    }

    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!withdrawal) {
      return NextResponse.json({ error: "Withdrawal not found" }, { status: 404 });
    }

    // Refund pending withdrawal account back to user available ledger account
    await prisma.$transaction(async (tx) => {
      let pendingAcc = await tx.ledgerAccount.findFirst({
        where: { userId: withdrawal.userId, accountType: "USER_PENDING_WITHDRAWAL", currency: "USDT" },
      });

      let availableAcc = await tx.ledgerAccount.findFirst({
        where: { userId: withdrawal.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
      });

      if (pendingAcc && availableAcc) {
        const ledgerTx = await tx.ledgerTransaction.create({
          data: {
            idempotencyKey: `w_rej_${withdrawal.id}_${Date.now()}`,
            description: `Withdrawal Rejected & Refunded: ${reason}`,
            referenceType: "WITHDRAWAL",
            referenceId: withdrawal.id,
          },
        });

        // Debit pending, Credit available
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: pendingAcc.id,
            direction: "DEBIT",
            amountMinor: withdrawal.amountMinor,
          },
        });

        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: availableAcc.id,
            direction: "CREDIT",
            amountMinor: withdrawal.amountMinor,
          },
        });
      }

      await tx.withdrawalRequest.update({
        where: { id: params.id },
        data: {
          status: "REJECTED",
          failureReason: reason,
        },
      });
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "WITHDRAWAL_REJECTED",
      targetResource: "WITHDRAWAL",
      targetId: params.id,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({
      success: true,
      message: "Withdrawal rejected and funds refunded to user available ledger account.",
    });
  } catch (error) {
    console.error("Withdrawal reject error:", error);
    return NextResponse.json({ error: "Failed to reject withdrawal" }, { status: 500 });
  }
}
