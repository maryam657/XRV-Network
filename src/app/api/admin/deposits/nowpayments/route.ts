import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { getNowPaymentsConfig } from "@/lib/nowpayments";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_DEPOSITS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status;
    }

    const [invoices, totals] = await Promise.all([
      prisma.cryptoDepositInvoice.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          user: { select: { id: true, fullName: true, email: true } },
        },
      }),
      prisma.cryptoDepositInvoice.findMany({
        select: { status: true, amountMinor: true, creditedAt: true },
      }),
    ]);

    let totalCreditedMinor = BigInt(0);
    let creditedCount = 0;
    let pendingCount = 0;

    for (const row of totals) {
      if (row.status === "FINISHED" && row.creditedAt) {
        totalCreditedMinor += row.amountMinor;
        creditedCount++;
      } else if (["WAITING", "CONFIRMING", "CONFIRMED", "SENDING"].includes(row.status)) {
        pendingCount++;
      }
    }

    const config = getNowPaymentsConfig();

    return NextResponse.json({
      success: true,
      gateway: {
        configuredMode: config.configuredMode.toUpperCase(),
        effectiveMode: config.effectiveMode.toUpperCase(),
        apiKeyConfigured: config.apiKeyConfigured,
        ipnSecretConfigured: config.ipnSecretConfigured,
        webhookUrl: config.webhookUrl,
        baseUrl: config.baseUrl,
      },
      stats: {
        totalInvoices: totals.length,
        creditedCount,
        pendingCount,
        totalCreditedUsdt: Number(totalCreditedMinor) / 1000000,
      },
      invoices: invoices.map((inv) => ({
        ...inv,
        amountMinor: inv.amountMinor.toString(),
        amountUsdt: Number(inv.amountMinor) / 1000000,
      })),
    });
  } catch (error) {
    console.error("Admin NOWPayments deposits GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch NOWPayments deposits" },
      { status: 500 }
    );
  }
}
