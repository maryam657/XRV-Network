import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in to your account to place a trade order.", requiresAuth: true }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const side = searchParams.get("side");
    const status = searchParams.get("status");

    const where: any = { userId: user.id };
    if (side && side !== "ALL") where.side = side;
    if (status && status !== "ALL") where.status = status;

    const orders = await prisma.tradeOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        merchant: { select: { name: true, completionRate: true } },
        payoutAccount: true,
      },
    });

    const serialized = orders.map((o) => ({
      ...o,
      type: o.side,
      amountUsdt: Number(o.amountUsdtMinor) / 1000000,
      feeUsdt: Number(o.feeMinor) / 1000000,
      amountMinor: o.amountUsdtMinor.toString(),
      amountUsdtMinor: o.amountUsdtMinor.toString(),
      fiatAmountMinor: Math.round(o.fiatAmount * 100).toString(),
      feeMinor: o.feeMinor.toString(),
    }));

    return NextResponse.json({ orders: serialized });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in to your account to place a trade order.", requiresAuth: true }, { status: 401 });
    }

    const body = await req.json();
    const {
      side,
      amountUsdt,
      quoteId,
      paymentChannel = "BANK_TRANSFER",
      payoutAccountId,
      newPayoutAccount,
      merchantId,
      idempotencyKey = `ord-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    } = body;

    let finalPayoutAccountId = payoutAccountId;

    // If SELL side and new inline payout account details were entered
    if (side === "SELL" && !finalPayoutAccountId && newPayoutAccount) {
      const { channel, accountTitle, accountNumber, bankName } = newPayoutAccount;
      if (accountTitle && accountNumber) {
        const createdAccount = await prisma.payoutAccount.create({
          data: {
            userId: user.id,
            channel: channel || paymentChannel,
            accountTitle: accountTitle.trim(),
            accountNumber: accountNumber.trim(),
            bankName: bankName?.trim() || channel || paymentChannel,
          },
        });
        finalPayoutAccountId = createdAccount.id;
      }
    }

    if (side === "SELL" && !finalPayoutAccountId) {
      return NextResponse.json(
        { error: "Please select or provide a receiving payout account (JazzCash, EasyPaisa, Bank, or Card)." },
        { status: 400 }
      );
    }

    const parsedAmount = parseFloat(amountUsdt);
    if (!parsedAmount || parsedAmount <= 0) {
      return NextResponse.json({ error: "Invalid trade amount." }, { status: 400 });
    }

    const amountMinor = BigInt(Math.round(parsedAmount * 1000000));

    // Verify quote if provided
    let rate = 280.0;
    let feeMinor = BigInt(Math.round(Number(amountMinor) * 0.005));
    let fiatAmount = parsedAmount * rate;

    if (quoteId) {
      const quote = await prisma.tradeQuote.findUnique({ where: { id: quoteId } });
      if (quote) {
        if (new Date() > quote.expiresAt) {
          return NextResponse.json({ error: "Trade quote has expired. Please refresh the quote." }, { status: 400 });
        }
        rate = quote.fiatRate;
        feeMinor = quote.feeMinor;
        fiatAmount = quote.fiatAmountTotal;
      }
    }

    const orderNumber = `XRV-${side === "BUY" ? "B" : "S"}${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15-minute payment window

    // If SELL side: Must lock user's available balance in ledger!
    const order = await prisma.$transaction(async (tx) => {
      if (side === "SELL") {
        // Query user's available ledger account
        const availableAcc = await tx.ledgerAccount.findFirst({
          where: { userId: user.id, accountType: "USER_AVAILABLE", currency: "USDT" },
          include: { entries: true },
        });

        const lockedAcc = await tx.ledgerAccount.findFirst({
          where: { userId: user.id, accountType: "USER_LOCKED_ESCROW", currency: "USDT" },
        });

        if (!availableAcc || !lockedAcc) {
          throw new Error("User ledger accounts not provisioned.");
        }

        let currentBalanceMinor = BigInt(0);
        for (const entry of availableAcc.entries) {
          if (entry.direction === "CREDIT") currentBalanceMinor += entry.amountMinor;
          else if (entry.direction === "DEBIT") currentBalanceMinor -= entry.amountMinor;
        }

        if (currentBalanceMinor < amountMinor) {
          throw new Error(`Insufficient available USDT balance. Available: ${Number(currentBalanceMinor) / 1000000} USDT`);
        }

        // Lock funds: DEBIT USER_AVAILABLE, CREDIT USER_LOCKED_ESCROW
        const lockTx = await tx.ledgerTransaction.create({
          data: {
            idempotencyKey: `lock-${idempotencyKey}`,
            description: `Lock USDT for Sell Order #${orderNumber}`,
            referenceType: "SELL_ORDER_LOCK",
            entries: {
              create: [
                {
                  accountId: availableAcc.id,
                  direction: "DEBIT",
                  amountMinor,
                },
                {
                  accountId: lockedAcc.id,
                  direction: "CREDIT",
                  amountMinor,
                },
              ],
            },
          },
        });
      }

      return tx.tradeOrder.create({
        data: {
          orderNumber,
          userId: user.id,
          side: side || "BUY",
          status: side === "BUY" ? "AWAITING_PAYMENT" : "USDT_LOCKED",
          amountUsdtMinor: amountMinor,
          fiatCurrency: "PKR",
          fiatAmount,
          feeMinor,
          rate,
          paymentChannel,
          payoutAccountId: finalPayoutAccountId || null,
          merchantId: merchantId || null,
          quoteId: quoteId || null,
          idempotencyKey,
          expiresAt,
        },
      });
    });

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        amountUsdt: Number(order.amountUsdtMinor) / 1000000,
        feeUsdt: Number(order.feeMinor) / 1000000,
        amountUsdtMinor: order.amountUsdtMinor.toString(),
        feeMinor: order.feeMinor.toString(),
      },
    });
  } catch (error: any) {
    console.error("Order POST error:", error);
    return NextResponse.json({ error: error.message || "Failed to create trade order." }, { status: 400 });
  }
}
