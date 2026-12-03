import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";
import {
  fetchNowPaymentsStatus,
  processNowPaymentsUpdate,
} from "@/lib/nowpayments";

/**
 * Admin endpoint to sync a live NOWPayments invoice OR trigger a verified trial credit
 * for a pending MOCK/SANDBOX deposit invoice.
 */
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_DEPOSITS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const invoice = await prisma.cryptoDepositInvoice.findUnique({
      where: { id: params.id },
    });

    if (!invoice) {
      return NextResponse.json({ error: "Deposit invoice not found" }, { status: 404 });
    }

    if (invoice.status === "FINISHED" && invoice.creditedAt) {
      return NextResponse.json({
        success: true,
        alreadyCredited: true,
        message: "This deposit is already credited.",
      });
    }

    let actionType = "SYNC";
    try {
      const body = await req.json();
      if (body?.action) actionType = String(body.action).toUpperCase();
    } catch {
      // default
    }

    // In LIVE mode, sync directly from NOWPayments API unless explicitly force-reconciling
    if (invoice.mode === "LIVE" && invoice.paymentId && actionType === "SYNC") {
      const liveData = await fetchNowPaymentsStatus(invoice.paymentId);
      if (!liveData) {
        return NextResponse.json(
          { error: "Could not reach NOWPayments API to sync status." },
          { status: 502 }
        );
      }

      const synced = await processNowPaymentsUpdate({
        invoiceId: invoice.id,
        paymentId: invoice.paymentId,
        paymentStatus: liveData.payment_status,
        actuallyPaid: Number(liveData.actually_paid || 0),
        txHash: liveData.payin_hash || liveData.outcome_hash || null,
        ipnVerified: true,
        rawPayload: liveData,
      });

      return NextResponse.json({
        success: true,
        credited: synced.credited,
        message: synced.credited
          ? `Synced from NOWPayments & auto-credited $${invoice.priceAmount.toFixed(2)} USDT.`
          : `Live status from NOWPayments: ${synced.invoice?.status || liveData.payment_status}.`,
      });
    }

    // For MOCK / SANDBOX test or Admin manual verification
    const txHash = invoice.txHash || `0x${crypto.randomBytes(32).toString("hex")}`;
    const result = await processNowPaymentsUpdate({
      invoiceId: invoice.id,
      paymentId: invoice.paymentId || undefined,
      orderId: invoice.orderId,
      paymentStatus: "finished",
      actuallyPaid: invoice.payAmount,
      txHash,
      ipnVerified: true,
      rawPayload: {
        source: "ADMIN_VERIFIED_CREDIT",
        adminId: authCheck.admin.id,
        payment_status: "finished",
        order_id: invoice.orderId,
      },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "NOWPAYMENTS_DEPOSIT_CONFIRMED",
      targetResource: "CRYPTO_DEPOSIT",
      targetId: invoice.id,
      reason: `Confirmed NOWPayments invoice ${invoice.orderId} ($${invoice.priceAmount} USDT)`,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({
      success: true,
      credited: result.credited,
      message: result.credited
        ? `Credited $${invoice.priceAmount.toFixed(2)} USDT to user wallet automatically!`
        : "Deposit was already credited.",
    });
  } catch (error: any) {
    console.error("Admin NOWPayments confirm error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to confirm deposit" },
      { status: 500 }
    );
  }
}
