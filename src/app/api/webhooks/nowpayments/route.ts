import { NextResponse } from "next/server";
import {
  getNowPaymentsConfig,
  verifyNowPaymentsIpnSignature,
  processNowPaymentsUpdate,
} from "@/lib/nowpayments";

/**
 * Official NOWPayments IPN (Instant Payment Notification) Webhook Endpoint.
 * Configure this URL in NOWPayments Dashboard -> Store Settings -> IPN Callback URL:
 *   https://<your-domain>/api/webhooks/nowpayments
 */
export async function POST(req: Request) {
  try {
    const signatureHeader = req.headers.get("x-nowpayments-sig");
    let payload: Record<string, unknown>;

    try {
      payload = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON webhook payload" }, { status: 400 });
    }

    const config = getNowPaymentsConfig();
    const isSignatureValid = verifyNowPaymentsIpnSignature(
      payload,
      signatureHeader,
      config.ipnSecret
    );

    if (!isSignatureValid) {
      console.warn("[NOWPayments IPN] Rejected webhook with invalid x-nowpayments-sig");
      return NextResponse.json(
        { error: "Invalid NOWPayments IPN signature" },
        { status: 401 }
      );
    }

    const paymentId = payload.payment_id ? String(payload.payment_id) : undefined;
    const orderId = payload.order_id ? String(payload.order_id) : undefined;
    const paymentStatus = String(payload.payment_status || "waiting");
    const actuallyPaid = Number(payload.actually_paid || 0);
    const txHash =
      (payload.payin_hash ? String(payload.payin_hash) : null) ||
      (payload.outcome_hash ? String(payload.outcome_hash) : null);

    if (!paymentId && !orderId) {
      return NextResponse.json(
        { error: "Missing payment_id and order_id in IPN payload" },
        { status: 400 }
      );
    }

    const result = await processNowPaymentsUpdate({
      paymentId,
      orderId,
      paymentStatus,
      actuallyPaid,
      txHash,
      ipnVerified: true,
      rawPayload: payload,
    });

    if (!result.found) {
      return NextResponse.json(
        { ok: true, ignored: true, reason: "Invoice not found in local registry" },
        { status: 200 }
      );
    }

    return NextResponse.json({
      ok: true,
      credited: result.credited,
      alreadyCredited: result.alreadyCredited,
      status: result.invoice?.status,
    });
  } catch (error) {
    console.error("[NOWPayments IPN] Webhook processing error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

export async function GET() {
  const config = getNowPaymentsConfig();
  return NextResponse.json({
    ok: true,
    gateway: "NOWPayments IPN Webhook Receiver",
    mode: config.effectiveMode.toUpperCase(),
    ready: true,
  });
}
