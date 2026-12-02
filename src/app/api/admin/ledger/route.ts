import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("VIEW_LEDGER");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const accountType = searchParams.get("accountType");
    const direction = searchParams.get("direction");
    const exportCsv = searchParams.get("export") === "csv";

    const where: any = {};
    if (accountType && accountType !== "ALL") {
      where.account = { accountType };
    }
    if (direction && direction !== "ALL") {
      where.direction = direction;
    }

    const entries = await prisma.ledgerEntry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: exportCsv ? 1000 : 100,
      include: {
        account: {
          select: { accountType: true, currency: true, user: { select: { email: true, fullName: true } } },
        },
        transaction: {
          select: { description: true, referenceType: true, referenceId: true, idempotencyKey: true },
        },
      },
    });

    if (exportCsv) {
      let csv = "ID,Timestamp,Account Type,User Email,Direction,Amount USDT,Reference Type,Description,Idempotency Key\n";
      for (const e of entries) {
        const usdt = (Number(e.amountMinor) / 1000000).toFixed(6);
        csv += `"${e.id}","${e.createdAt.toISOString()}","${e.account.accountType}","${e.account.user?.email || "Platform"}","${e.direction}","${usdt}","${e.transaction.referenceType}","${e.transaction.description}","${e.transaction.idempotencyKey}"\n`;
      }
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="xrv_ledger_export.csv"',
        },
      });
    }

    const serialized = entries.map((e) => ({
      id: e.id,
      direction: e.direction,
      amountMinor: e.amountMinor.toString(),
      amountUsdt: Number(e.amountMinor) / 1000000,
      accountType: e.account.accountType,
      currency: e.account.currency,
      user: e.account.user,
      transaction: e.transaction,
      createdAt: e.createdAt,
    }));

    return NextResponse.json({ entries: serialized });
  } catch (error) {
    console.error("Ledger GET error:", error);
    return NextResponse.json({ error: "Failed to query ledger entries" }, { status: 500 });
  }
}
