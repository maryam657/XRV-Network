import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getNowPaymentsConfig,
  signNowPaymentsIpn,
  verifyNowPaymentsIpnSignature,
  processNowPaymentsUpdate,
} from "@/lib/nowpayments";

/**
 * Trial / Sandbox IPN Simulator.
 * Generates a real HMAC-SHA512 signed NOWPayments IPN payload and runs it through
 * the exact signature verification and atomic wallet auto-credit pipeline.
 * Permanently disabled when NOWPAYMENTS_MODE=live.
 */
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const config = getNowPaymentsConfig();
    if (config.effectiveMode === "live") {
      return NextResponse.json(
        { error: "Simulation is disabled in LIVE production mode." },
        { status: 403 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const invoice = await prisma.cryptoDepositInvoice.findUnique({
      where: { id: params.id },
    });

    if (!invoice || (invoice.userId !== user.id && !["ADMIN", "SUPER_ADMIN"].includes(user.role))) {
      return NextResponse.json({ error: "Deposit invoice not found" }, { status: 404 });
    }

    if (invoice.mode === "LIVE") {
      return NextResponse.json(
        { error: "Cannot simulate a LIVE gateway invoice." },
        { status: 403 }
      );
    }

    let targetStatus = "finished";
    try {
      const body = await req.json();
      if (body?.status) targetStatus = String(body.status).toLowerCase();
    } catch {
      // default to "finished"
    }

    const simulatedTxHash = `0x${crypto.randomBytes(32).toString("hex")}`;
    const ipnPayload: Record<string, unknown> = {
      payment_id: invoice.paymentId,
      payment_status: targetStatus,
      pay_address: invoice.payAddress,
      price_amount: invoice.priceAmount,
      price_currency: invoice.priceCurrency,
      pay_amount: invoice.payAmount,
      actually_paid: invoice.payAmount,
      pay_currency: invoice.payCurrency,
      order_id: invoice.orderId,
      order_description: `XRV Auto-Deposit (${invoice.orderId})`,
      payin_hash: simulatedTxHash,
      created_at: invoice.createdAt.toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Sign and verify using the exact NOWPayments HMAC-SHA512 spec
    const signature = signNowPaymentsIpn(ipnPayload);
    const verified = verifyNowPaymentsIpnSignature(ipnPayload, signature);
    if (!verified) {
      return NextResponse.json({ error: "Internal IPN signature self-check failed" }, { status: 500 });
    }

    const result = await processNowPaymentsUpdate({
      invoiceId: invoice.id,
      paymentId: invoice.paymentId || undefined,
      orderId: invoice.orderId,
      paymentStatus: targetStatus,
      actuallyPaid: invoice.payAmount,
      txHash: simulatedTxHash,
      ipnVerified: true,
      rawPayload: ipnPayload,
    });

    if (!result.found || !result.invoice) {
      return NextResponse.json({ error: "Invoice processing failed" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      credited: result.credited,
      alreadyCredited: result.alreadyCredited,
      ipnSignatureVerified: true,
      message: result.credited
        ? `Auto-credited $${invoice.priceAmount.toFixed(2)} USDT to wallet via verified NOWPayments IPN!`
        : result.alreadyCredited
        ? "Deposit was already credited (idempotency protected)."
        : `Deposit status updated to ${result.invoice.status}.`,
      invoice: {
        ...result.invoice,
        amountMinor: result.invoice.amountMinor.toString(),
        amountUsdt: Number(result.invoice.amountMinor) / 1000000,
      },
    });
  } catch (error: any) {
    console.error("NOWPayments simulate IPN error:", error);
    return NextResponse.json(
      { error: error?.message || "Simulation failed" },
      { status: 500 }
    );
  }
}
