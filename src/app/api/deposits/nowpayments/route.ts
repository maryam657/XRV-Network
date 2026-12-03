import { NextResponse } from "next/server";
import QRCode from "qrcode";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createNowPaymentsPayment,
  getNowPaymentsConfig,
  SUPPORTED_CRYPTO_CURRENCIES,
} from "@/lib/nowpayments";

function serializeInvoice(inv: any) {
  return {
    ...inv,
    amountMinor: inv.amountMinor.toString(),
    amountUsdt: Number(inv.amountMinor) / 1000000,
  };
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to view your auto-deposits.", requiresAuth: true },
        { status: 401 }
      );
    }

    const config = getNowPaymentsConfig();
    const invoices = await prisma.cryptoDepositInvoice.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    });

    return NextResponse.json({
      success: true,
      gateway: {
        mode: config.effectiveMode.toUpperCase(),
        supportedCurrencies: Object.values(SUPPORTED_CRYPTO_CURRENCIES),
      },
      invoices: invoices.map(serializeInvoice),
    });
  } catch (error) {
    console.error("NOWPayments GET deposits error:", error);
    return NextResponse.json(
      { error: "Failed to load auto-deposit history" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to generate a deposit address.", requiresAuth: true },
        { status: 401 }
      );
    }

    // Check global deposit kill-switch
    const killSwitch = await prisma.systemKillSwitch.findUnique({
      where: { id: "global_kill_switches" },
    });
    if (killSwitch?.depositsPaused) {
      return NextResponse.json(
        { error: "Crypto deposits are temporarily paused by administration." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const amount = parseFloat(body?.amountUsdt ?? body?.amount);
    const payCurrency = String(body?.payCurrency || "usdtbsc").toLowerCase();

    const currencyMeta = SUPPORTED_CRYPTO_CURRENCIES[payCurrency];
    if (!currencyMeta) {
      return NextResponse.json(
        { error: "Unsupported deposit currency. Choose USDT (BEP-20), USDT (TRC-20), or BNB." },
        { status: 400 }
      );
    }

    if (isNaN(amount) || amount < currencyMeta.minAmountUsd) {
      return NextResponse.json(
        { error: `Minimum auto-deposit amount is $${currencyMeta.minAmountUsd} USDT.` },
        { status: 400 }
      );
    }

    if (amount > 100000) {
      return NextResponse.json(
        { error: "Maximum single auto-deposit limit is $100,000 USDT." },
        { status: 400 }
      );
    }

    const cleanAmount = Math.round(amount * 100) / 100;
    const orderId = `XRV-NP-${Date.now()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    const gwPayment = await createNowPaymentsPayment({
      orderId,
      priceAmount: cleanAmount,
      payCurrency: currencyMeta.code,
      orderDescription: `XRV Auto-Deposit $${cleanAmount} USDT (${currencyMeta.label})`,
    });

    const amountMinor = BigInt(Math.round(cleanAmount * 1000000));

    const invoice = await prisma.cryptoDepositInvoice.create({
      data: {
        orderId,
        userId: user.id,
        provider: "NOWPAYMENTS",
        mode: gwPayment.mode,
        paymentId: gwPayment.paymentId,
        invoiceUrl: gwPayment.invoiceUrl || null,
        payAddress: gwPayment.payAddress,
        payCurrency: gwPayment.payCurrency,
        networkLabel: currencyMeta.label,
        priceCurrency: gwPayment.priceCurrency,
        priceAmount: cleanAmount,
        payAmount: gwPayment.payAmount,
        amountMinor,
        status: "WAITING",
        expiresAt: gwPayment.expiresAt,
      },
    });

    const qrCodeDataUrl = await QRCode.toDataURL(invoice.payAddress, {
      width: 240,
      margin: 2,
      color: { dark: "#0B0E11", light: "#FFFFFF" },
    });

    return NextResponse.json({
      success: true,
      invoice: serializeInvoice(invoice),
      qrCodeDataUrl,
    });
  } catch (error: any) {
    console.error("NOWPayments create deposit error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to initialize NOWPayments deposit" },
      { status: 500 }
    );
  }
}
