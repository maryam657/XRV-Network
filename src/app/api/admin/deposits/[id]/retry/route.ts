import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_DEPOSITS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const deposit = await prisma.depositRecord.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!deposit) {
      return NextResponse.json({ error: "Deposit record not found" }, { status: 404 });
    }

    // Credit double-entry ledger if not already credited
    if (deposit.status !== "CREDITED") {
      await prisma.$transaction(async (tx) => {
        let userAvailable = await tx.ledgerAccount.findFirst({
          where: { userId: deposit.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
        });

        if (!userAvailable) {
          userAvailable = await tx.ledgerAccount.create({
            data: { userId: deposit.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
          });
        }

        let omnibusAccount = await tx.ledgerAccount.findFirst({
          where: { accountType: "ESCROW_HOLDING", currency: "USDT" },
        });

        if (!omnibusAccount) {
          omnibusAccount = await tx.ledgerAccount.create({
            data: { accountType: "ESCROW_HOLDING", currency: "USDT" },
          });
        }

        const ledgerTx = await tx.ledgerTransaction.create({
          data: {
            idempotencyKey: `dep_retry_${deposit.txHash}_${deposit.logIndex}`,
            description: `On-chain USDT Deposit: ${deposit.txHash}`,
            referenceType: "DEPOSIT",
            referenceId: deposit.id,
          },
        });

        // Credit user, Debit omnibus
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: userAvailable.id,
            direction: "CREDIT",
            amountMinor: deposit.amountMinor,
          },
        });

        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: omnibusAccount.id,
            direction: "DEBIT",
            amountMinor: deposit.amountMinor,
          },
        });

        await tx.depositRecord.update({
          where: { id: deposit.id },
          data: { status: "CREDITED", confirmations: 12 },
        });
      });
    }

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "DEPOSIT_MANUAL_REQUEUE_CREDITED",
      targetResource: "DEPOSIT",
      targetId: params.id,
      reason: "Manual retry of stuck on-chain deposit",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({ success: true, message: "Deposit processed and credited to user balance." });
  } catch (error) {
    console.error("Deposit retry error:", error);
    return NextResponse.json({ error: "Failed to retry deposit" }, { status: 500 });
  }
}
