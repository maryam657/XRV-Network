import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export type NowPaymentsMode = "mock" | "sandbox" | "live";

export interface SupportedCryptoOption {
  code: string;
  label: string;
  network: string;
  symbol: string;
  approxUsdRate: number;
  minAmountUsd: number;
  recommended?: boolean;
}

export const SUPPORTED_CRYPTO_CURRENCIES: Record<string, SupportedCryptoOption> = {
  usdtbsc: {
    code: "usdtbsc",
    label: "USDT (BEP-20)",
    network: "BNB Smart Chain (BEP-20)",
    symbol: "USDT",
    approxUsdRate: 1.0,
    minAmountUsd: 10,
    recommended: true,
  },
  usdttrc20: {
    code: "usdttrc20",
    label: "USDT (TRC-20)",
    network: "TRON Network (TRC-20)",
    symbol: "USDT",
    approxUsdRate: 1.0,
    minAmountUsd: 10,
  },
  bnbbsc: {
    code: "bnbbsc",
    label: "BNB (BEP-20)",
    network: "BNB Smart Chain (BEP-20)",
    symbol: "BNB",
    approxUsdRate: 620.0,
    minAmountUsd: 10,
  },
};

export function getNowPaymentsConfig() {
  const rawMode = (process.env.NOWPAYMENTS_MODE || "mock").toLowerCase();
  const mode: NowPaymentsMode =
    rawMode === "live" ? "live" : rawMode === "sandbox" ? "sandbox" : "mock";

  const apiKey = (process.env.NOWPAYMENTS_API_KEY || "").trim();
  const ipnSecret = (process.env.NOWPAYMENTS_IPN_SECRET || "").trim();
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");

  // If mode is sandbox/live without API key, fall back safely to mock execution while flagging status
  const effectiveMode: NowPaymentsMode =
    mode !== "mock" && !apiKey ? "mock" : mode;

  const baseUrl =
    effectiveMode === "live"
      ? "https://api.nowpayments.io/v1"
      : "https://api-sandbox.nowpayments.io/v1";

  const effectiveIpnSecret =
    ipnSecret || "xrv_local_mock_nowpayments_ipn_secret_key";

  return {
    configuredMode: mode,
    effectiveMode,
    baseUrl,
    apiKey,
    apiKeyConfigured: Boolean(apiKey),
    ipnSecret: effectiveIpnSecret,
    ipnSecretConfigured: Boolean(ipnSecret),
    appUrl,
    webhookUrl: `${appUrl}/api/webhooks/nowpayments`,
  };
}

/**
 * Recursively sorts object keys alphabetically per NOWPayments IPN HMAC-SHA512 spec.
 */
export function sortObjectDeep(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(sortObjectDeep);
  }
  if (obj !== null && typeof obj === "object") {
    const record = obj as Record<string, unknown>;
    return Object.keys(record)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectDeep(record[key]);
        return acc;
      }, {});
  }
  return obj;
}

/**
 * Generates an official NOWPayments-compatible HMAC-SHA512 signature for a webhook payload.
 */
export function signNowPaymentsIpn(payload: Record<string, unknown>, secret?: string): string {
  const ipnSecret = secret || getNowPaymentsConfig().ipnSecret;
  const sorted = sortObjectDeep(payload);
  const jsonString = JSON.stringify(sorted);
  return crypto.createHmac("sha512", ipnSecret).update(jsonString).digest("hex");
}

/**
 * Verifies the `x-nowpayments-sig` header using timing-safe HMAC-SHA512 comparison.
 */
export function verifyNowPaymentsIpnSignature(
  payload: Record<string, unknown>,
  signatureHeader: string | null | undefined,
  secret?: string
): boolean {
  if (!signatureHeader || typeof signatureHeader !== "string") return false;
  const expected = signNowPaymentsIpn(payload, secret);
  try {
    const sigBuf = Buffer.from(signatureHeader.trim().toLowerCase(), "hex");
    const expBuf = Buffer.from(expected.toLowerCase(), "hex");
    if (sigBuf.length !== expBuf.length || sigBuf.length === 0) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

export function normalizeNowPaymentsStatus(raw?: string | null): string {
  const s = (raw || "waiting").toLowerCase();
  switch (s) {
    case "waiting":
      return "WAITING";
    case "confirming":
      return "CONFIRMING";
    case "confirmed":
      return "CONFIRMED";
    case "sending":
      return "SENDING";
    case "partially_paid":
      return "PARTIALLY_PAID";
    case "finished":
      return "FINISHED";
    case "failed":
      return "FAILED";
    case "refunded":
      return "FAILED";
    case "expired":
      return "EXPIRED";
    default:
      return s.toUpperCase();
  }
}

function generateMockAddress(payCurrency: string, seed: string): string {
  const hash = crypto.createHash("sha256").update(seed).digest("hex");
  if (payCurrency === "usdttrc20") {
    // Realistic TRON Base58-like address for mock mode
    const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let out = "T";
    for (let i = 0; i < 33; i++) {
      const byte = parseInt(hash.slice((i * 2) % 62, ((i * 2) % 62) + 2), 16);
      out += chars[byte % chars.length];
    }
    return out;
  }
  // Standard EVM / BEP-20 40-hex address
  return `0x${hash.slice(0, 40)}`;
}

export interface CreateGatewayPaymentParams {
  orderId: string;
  priceAmount: number;
  payCurrency: string;
  orderDescription?: string;
}

export interface GatewayPaymentResponse {
  mode: "MOCK" | "SANDBOX" | "LIVE";
  paymentId: string;
  payAddress: string;
  payAmount: number;
  payCurrency: string;
  priceAmount: number;
  priceCurrency: string;
  invoiceUrl?: string;
  expiresAt: Date;
}

/**
 * Creates a NOWPayments payment request (Live / Sandbox API or Mock Trial Mode).
 */
export async function createNowPaymentsPayment(
  params: CreateGatewayPaymentParams
): Promise<GatewayPaymentResponse> {
  const config = getNowPaymentsConfig();
  const currencyMeta =
    SUPPORTED_CRYPTO_CURRENCIES[params.payCurrency] || SUPPORTED_CRYPTO_CURRENCIES.usdtbsc;

  if (config.effectiveMode === "mock") {
    const paymentId = `np_mock_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
    const payAddress = generateMockAddress(currencyMeta.code, `${params.orderId}:${paymentId}`);
    const payAmount =
      currencyMeta.approxUsdRate === 1
        ? Math.round(params.priceAmount * 100) / 100
        : Math.round((params.priceAmount / currencyMeta.approxUsdRate) * 1000000) / 1000000;

    return {
      mode: "MOCK",
      paymentId,
      payAddress,
      payAmount,
      payCurrency: currencyMeta.code,
      priceAmount: params.priceAmount,
      priceCurrency: "usd",
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    };
  }

  // Real NOWPayments API (Sandbox or Live)
  const payload = {
    price_amount: params.priceAmount,
    price_currency: "usd",
    pay_currency: currencyMeta.code,
    ipn_callback_url: config.webhookUrl,
    order_id: params.orderId,
    order_description: params.orderDescription || `XRV Network Auto-Deposit (${params.orderId})`,
  };

  const res = await fetch(`${config.baseUrl}/payment`, {
    method: "POST",
    headers: {
      "x-api-key": config.apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok || !data?.pay_address) {
    throw new Error(
      data?.message || data?.error || `NOWPayments API error (${res.status})`
    );
  }

  const expiresAt = data.expiration_estimate_date
    ? new Date(data.expiration_estimate_date)
    : new Date(Date.now() + 30 * 60 * 1000);

  return {
    mode: config.effectiveMode === "live" ? "LIVE" : "SANDBOX",
    paymentId: String(data.payment_id),
    payAddress: String(data.pay_address),
    payAmount: Number(data.pay_amount || params.priceAmount),
    payCurrency: String(data.pay_currency || currencyMeta.code),
    priceAmount: Number(data.price_amount || params.priceAmount),
    priceCurrency: String(data.price_currency || "usd"),
    invoiceUrl: data.invoice_url || undefined,
    expiresAt,
  };
}

/**
 * Fetches live payment status directly from NOWPayments API (for backup polling when in sandbox/live).
 */
export async function fetchNowPaymentsStatus(paymentId: string): Promise<any | null> {
  const config = getNowPaymentsConfig();
  if (config.effectiveMode === "mock" || !paymentId || paymentId.startsWith("np_mock_")) {
    return null;
  }

  const res = await fetch(`${config.baseUrl}/payment/${encodeURIComponent(paymentId)}`, {
    headers: {
      "x-api-key": config.apiKey,
    },
    cache: "no-store",
  });

  if (!res.ok) return null;
  return await res.json();
}

export interface ProcessDepositCreditInput {
  orderId?: string;
  paymentId?: string;
  invoiceId?: string;
  paymentStatus: string;
  actuallyPaid?: number;
  txHash?: string | null;
  ipnVerified?: boolean;
  rawPayload?: Record<string, unknown>;
}

/**
 * Atomically updates a NOWPayments deposit invoice and auto-credits the user's
 * double-entry USDT wallet when status reaches CONFIRMED or FINISHED.
 * Completely idempotent: duplicate IPNs will never double-credit.
 */
export async function processNowPaymentsUpdate(input: ProcessDepositCreditInput) {
  const normalizedStatus = normalizeNowPaymentsStatus(input.paymentStatus);

  // Locate invoice by id, paymentId, or orderId
  const invoice = await prisma.cryptoDepositInvoice.findFirst({
    where: input.invoiceId
      ? { id: input.invoiceId }
      : input.paymentId
      ? { paymentId: input.paymentId }
      : { orderId: input.orderId },
    include: {
      user: { select: { id: true, email: true, fullName: true } },
    },
  });

  if (!invoice) {
    return { found: false as const, credited: false, alreadyCredited: false };
  }

  const shouldCredit =
    normalizedStatus === "FINISHED" || normalizedStatus === "CONFIRMED";

  // Already credited? Idempotent no-op.
  if (invoice.creditedAt && invoice.ledgerTxId) {
    return {
      found: true as const,
      credited: false,
      alreadyCredited: true,
      invoice,
    };
  }

  // Non-crediting status update (e.g., WAITING -> CONFIRMING -> SENDING -> EXPIRED/FAILED)
  if (!shouldCredit) {
    const updated = await prisma.cryptoDepositInvoice.update({
      where: { id: invoice.id },
      data: {
        status: normalizedStatus,
        actuallyPaid:
          typeof input.actuallyPaid === "number" && input.actuallyPaid > 0
            ? input.actuallyPaid
            : invoice.actuallyPaid,
        txHash: input.txHash || invoice.txHash,
        ipnVerified: input.ipnVerified ? true : invoice.ipnVerified,
        rawWebhookPayload: input.rawPayload
          ? JSON.stringify(input.rawPayload)
          : invoice.rawWebhookPayload,
      },
    });
    return {
      found: true as const,
      credited: false,
      alreadyCredited: false,
      invoice: updated,
    };
  }

  // Check system kill switch before crediting
  const killSwitch = await prisma.systemKillSwitch.findUnique({
    where: { id: "global_kill_switches" },
  });
  if (killSwitch?.depositsPaused) {
    const pausedInvoice = await prisma.cryptoDepositInvoice.update({
      where: { id: invoice.id },
      data: {
        status: "CONFIRMING",
        txHash: input.txHash || invoice.txHash,
        ipnVerified: input.ipnVerified ? true : invoice.ipnVerified,
        rawWebhookPayload: input.rawPayload
          ? JSON.stringify(input.rawPayload)
          : invoice.rawWebhookPayload,
      },
    });
    return {
      found: true as const,
      credited: false,
      alreadyCredited: false,
      paused: true,
      invoice: pausedInvoice,
    };
  }

  // Determine exact USDT amount to credit
  const isUsdt = invoice.payCurrency.toLowerCase().startsWith("usdt");
  const effectiveUsdtAmount =
    isUsdt && typeof input.actuallyPaid === "number" && input.actuallyPaid > 0
      ? input.actuallyPaid
      : invoice.priceAmount;

  const creditMinor = BigInt(Math.round(effectiveUsdtAmount * 1000000));
  const idempotencyKey = `np_auto_deposit_${invoice.orderId}`;
  const txHash =
    input.txHash ||
    invoice.txHash ||
    `0x${crypto
      .createHash("sha256")
      .update(`${invoice.orderId}:${Date.now()}`)
      .digest("hex")}`;

  // Atomic double-entry ledger transaction
  const result = await prisma.$transaction(async (tx) => {
    // Re-check inside transaction for strict race-condition safety
    const existingLedger = await tx.ledgerTransaction.findUnique({
      where: { idempotencyKey },
    });

    if (existingLedger) {
      const current = await tx.cryptoDepositInvoice.findUnique({
        where: { id: invoice.id },
      });
      return { alreadyCredited: true, invoice: current! };
    }

    let userAvailable = await tx.ledgerAccount.findFirst({
      where: {
        userId: invoice.userId,
        accountType: "USER_AVAILABLE",
        currency: "USDT",
      },
    });

    if (!userAvailable) {
      userAvailable = await tx.ledgerAccount.create({
        data: {
          userId: invoice.userId,
          accountType: "USER_AVAILABLE",
          currency: "USDT",
        },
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
        idempotencyKey,
        description: `NOWPayments Auto-Deposit (${invoice.networkLabel}) - ${invoice.orderId}`,
        referenceType: "DEPOSIT",
        referenceId: invoice.id,
      },
    });

    // Credit User Available USDT
    await tx.ledgerEntry.create({
      data: {
        transactionId: ledgerTx.id,
        accountId: userAvailable.id,
        direction: "CREDIT",
        amountMinor: creditMinor,
      },
    });

    // Debit Platform Omnibus / Gateway Holding
    await tx.ledgerEntry.create({
      data: {
        transactionId: ledgerTx.id,
        accountId: omnibusAccount.id,
        direction: "DEBIT",
        amountMinor: creditMinor,
      },
    });

    // Mirror into DepositRecord for unified Admin Reconciliation & Audit views
    await tx.depositRecord.upsert({
      where: {
        txHash_logIndex: { txHash, logIndex: 0 },
      },
      create: {
        userId: invoice.userId,
        txHash,
        logIndex: 0,
        fromAddress: `NOWPAYMENTS:${invoice.mode}`,
        toAddress: invoice.payAddress,
        amountMinor: creditMinor,
        blockNumber: BigInt(Math.floor(Date.now() / 1000)),
        confirmations: 12,
        status: "CREDITED",
      },
      update: {
        status: "CREDITED",
        confirmations: 12,
      },
    });

    // Record user activity log
    await tx.activityLog.create({
      data: {
        userId: invoice.userId,
        action: "NOWPAYMENTS_AUTO_DEPOSIT_CREDITED",
        details: JSON.stringify({
          orderId: invoice.orderId,
          paymentId: invoice.paymentId,
          amountUsdt: effectiveUsdtAmount,
          payCurrency: invoice.payCurrency,
          mode: invoice.mode,
          txHash,
        }),
      },
    });

    const updatedInvoice = await tx.cryptoDepositInvoice.update({
      where: { id: invoice.id },
      data: {
        status: "FINISHED",
        actuallyPaid:
          typeof input.actuallyPaid === "number" && input.actuallyPaid > 0
            ? input.actuallyPaid
            : invoice.payAmount,
        amountMinor: creditMinor,
        txHash,
        ipnVerified: input.ipnVerified ?? true,
        ledgerTxId: ledgerTx.id,
        creditedAt: new Date(),
        rawWebhookPayload: input.rawPayload
          ? JSON.stringify(input.rawPayload)
          : invoice.rawWebhookPayload,
      },
    });

    return { alreadyCredited: false, invoice: updatedInvoice };
  });

  return {
    found: true as const,
    credited: !result.alreadyCredited,
    alreadyCredited: result.alreadyCredited,
    invoice: result.invoice,
  };
}
