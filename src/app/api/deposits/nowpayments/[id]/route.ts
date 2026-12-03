import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  fetchNowPaymentsStatus,
  processNowPaymentsUpdate,
} from "@/lib/nowpayments";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized", requiresAuth: true }, { status: 401 });
    }

    let invoice = await prisma.cryptoDepositInvoice.findUnique({
      where: { id: params.id },
    });

    if (!invoice || (invoice.userId !== user.id && !["ADMIN", "SUPER_ADMIN"].includes(user.role))) {
      return NextResponse.json({ error: "Deposit invoice not found" }, { status: 404 });
    }

    // If pending in SANDBOX or LIVE mode, also poll NOWPayments directly as a fast backup to IPN
    if (
      invoice.mode !== "MOCK" &&
      invoice.paymentId &&
      !["FINISHED", "FAILED", "EXPIRED"].includes(invoice.status)
    ) {
      try {
        const liveData = await fetchNowPaymentsStatus(invoice.paymentId);
        if (liveData?.payment_status) {
          const synced = await processNowPaymentsUpdate({
            invoiceId: invoice.id,
            paymentId: invoice.paymentId,
            paymentStatus: liveData.payment_status,
            actuallyPaid: Number(liveData.actually_paid || 0),
            txHash: liveData.payin_hash || liveData.outcome_hash || null,
            ipnVerified: false,
            rawPayload: liveData,
          });
          if (synced.found && synced.invoice) {
            invoice = synced.invoice;
          }
        }
      } catch (syncErr) {
        console.warn("NOWPayments live poll sync notice:", syncErr);
      }
    }

    // Auto-expire if past expiry while still WAITING
    if (invoice.status === "WAITING" && new Date() > invoice.expiresAt) {
      invoice = await prisma.cryptoDepositInvoice.update({
        where: { id: invoice.id },
        data: { status: "EXPIRED" },
      });
    }

    const qrCodeDataUrl = await QRCode.toDataURL(invoice.payAddress, {
      width: 240,
      margin: 2,
      color: { dark: "#0B0E11", light: "#FFFFFF" },
    });

    return NextResponse.json({
      success: true,
      invoice: {
        ...invoice,
        amountMinor: invoice.amountMinor.toString(),
        amountUsdt: Number(invoice.amountMinor) / 1000000,
      },
      qrCodeDataUrl,
    });
  } catch (error) {
    console.error("NOWPayments invoice GET error:", error);
    return NextResponse.json({ error: "Failed to check deposit status" }, { status: 500 });
  }
}
