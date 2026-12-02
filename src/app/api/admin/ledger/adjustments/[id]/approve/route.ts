import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("APPROVE_ADJUSTMENT");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { action, reason } = await req.json(); // action: "APPROVE" or "REJECT"

    const adjustment = await prisma.ledgerAdjustment.findUnique({
      where: { id: params.id },
      include: { targetUser: true },
    });

    if (!adjustment) {
      return NextResponse.json({ error: "Adjustment request not found" }, { status: 404 });
    }

    if (adjustment.status !== "PENDING_APPROVAL") {
      return NextResponse.json(
        { error: `Adjustment has already been resolved with status: ${adjustment.status}` },
        { status: 400 }
      );
    }

    // STRICT MAKER-CHECKER ENFORCEMENT:
    // The proposing admin CANNOT approve their own adjustment!
    if (adjustment.makerAdminId === authCheck.admin.id) {
      return NextResponse.json(
        {
          error:
            "Maker-Checker Security Violation: The administrator who proposed this adjustment cannot approve it. A separate administrator must act as the checker.",
        },
        { status: 403 }
      );
    }

    if (action === "REJECT") {
      const updated = await prisma.ledgerAdjustment.update({
        where: { id: params.id },
        data: {
          status: "REJECTED",
          checkerAdminId: authCheck.admin.id,
        },
      });

      await logAdminAction({
        adminId: authCheck.admin.id,
        action: "LEDGER_ADJUSTMENT_REJECTED",
        targetResource: "LEDGER_ADJUSTMENT",
        targetId: params.id,
        reason: reason || "Rejected by checker administrator",
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      });

      return NextResponse.json({ success: true, message: "Adjustment rejected", adjustment: updated });
    }

    // Execute Double-Entry Transaction
    let executedTxId = "";
    await prisma.$transaction(async (tx) => {
      // 1. Ensure Platform Fees/Adjustment account exists
      let platformAccount = await tx.ledgerAccount.findFirst({
        where: { accountType: "PLATFORM_FEES", currency: "USDT" },
      });

      if (!platformAccount) {
        platformAccount = await tx.ledgerAccount.create({
          data: {
            accountType: "PLATFORM_FEES",
            currency: "USDT",
          },
        });
      }

      // 2. Create LedgerTransaction
      const ledgerTx = await tx.ledgerTransaction.create({
        data: {
          idempotencyKey: adjustment.idempotencyKey,
          description: `Administrative Balance Adjustment: ${adjustment.reason}`,
          referenceType: "MANUAL_ADJUSTMENT",
          referenceId: adjustment.id,
        },
      });
      executedTxId = ledgerTx.id;

      // 3. Create Double Entries
      if (adjustment.direction === "CREDIT") {
        // User gets CREDIT, Platform gets DEBIT
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: adjustment.targetAccountId,
            direction: "CREDIT",
            amountMinor: adjustment.amountMinor,
          },
        });
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: platformAccount.id,
            direction: "DEBIT",
            amountMinor: adjustment.amountMinor,
          },
        });
      } else {
        // User gets DEBIT, Platform gets CREDIT
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: adjustment.targetAccountId,
            direction: "DEBIT",
            amountMinor: adjustment.amountMinor,
          },
        });
        await tx.ledgerEntry.create({
          data: {
            transactionId: ledgerTx.id,
            accountId: platformAccount.id,
            direction: "CREDIT",
            amountMinor: adjustment.amountMinor,
          },
        });
      }

      // 4. Update status to APPROVED_EXECUTED
      await tx.ledgerAdjustment.update({
        where: { id: params.id },
        data: {
          status: "APPROVED_EXECUTED",
          checkerAdminId: authCheck.admin.id,
          ledgerTxId: ledgerTx.id,
        },
      });
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "LEDGER_ADJUSTMENT_APPROVED_EXECUTED",
      targetResource: "LEDGER_ADJUSTMENT",
      targetId: params.id,
      reason: reason || "Approved and double-entry ledger settlement executed",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      afterState: { ledgerTxId: executedTxId, status: "APPROVED_EXECUTED" },
    });

    return NextResponse.json({
      success: true,
      message: "Maker-Checker approval validated. Double-entry ledger adjustment executed successfully.",
    });
  } catch (error) {
    console.error("Adjustment approval error:", error);
    return NextResponse.json({ error: "Failed to approve ledger adjustment" }, { status: 500 });
  }
}
