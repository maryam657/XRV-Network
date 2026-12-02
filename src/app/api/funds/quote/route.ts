import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amountUsdt, side = "BUY", fiatCurrency = "PKR" } = body;

    const parsedAmount = parseFloat(amountUsdt);
    if (!parsedAmount || parsedAmount <= 0) {
      return NextResponse.json({ error: "Please enter a valid amount greater than 0" }, { status: 400 });
    }

    const settings = await prisma.tradeSetting.findUnique({
      where: { id: "global_trade_settings" },
    });

    if (settings && !settings.isTradingEnabled) {
      return NextResponse.json({ error: "Trading is temporarily paused by platform administration." }, { status: 503 });
    }

    // Determine exchange rate based on fiat currency
    let rate = 280.0;
    if (fiatCurrency === "PKR") rate = settings?.usdtPkrRate || 280.0;
    else if (fiatCurrency === "USD") rate = settings?.usdtUsdRate || 1.0;
    else if (fiatCurrency === "EUR") rate = settings?.usdtEurRate || 0.92;

    // Slight spread: Buy at rate, Sell at rate * 0.998
    const finalRate = side === "SELL" ? rate * 0.998 : rate;

    const amountUsdtMinor = BigInt(Math.round(parsedAmount * 1000000));
    const feePercentage = settings?.feePercentage || 0.5;
    const feeMinor = BigInt(Math.round(Number(amountUsdtMinor) * (feePercentage / 100)));
    const fiatAmountTotal = Math.round(parsedAmount * finalRate * 100) / 100;

    const timeoutSeconds = settings?.quoteTimeoutSeconds || 60;
    const expiresAt = new Date(Date.now() + timeoutSeconds * 1000);

    const quote = await prisma.tradeQuote.create({
      data: {
        side: side || "BUY",
        amountUsdtMinor,
        fiatCurrency,
        fiatRate: finalRate,
        fiatAmountTotal,
        feeMinor,
        expiresAt,
      },
    });

    return NextResponse.json({
      success: true,
      quote: {
        id: quote.id,
        side: quote.side,
        amountUsdt: parsedAmount,
        fiatCurrency: quote.fiatCurrency,
        fiatRate: quote.fiatRate,
        fiatAmountTotal: quote.fiatAmountTotal,
        feeUsdt: Number(feeMinor) / 1000000,
        expiresAt: quote.expiresAt.toISOString(),
        validitySeconds: timeoutSeconds,
      },
    });
  } catch (error) {
    console.error("Quote generation error:", error);
    return NextResponse.json({ error: "Failed to generate trade quote" }, { status: 500 });
  }
}
