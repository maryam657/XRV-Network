import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_ORDERS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const side = searchParams.get("side");

    const where: any = {};
    if (status && status !== "ALL") where.status = status;
    if (side && side !== "ALL") where.side = side;

    const orders = await prisma.tradeOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { fullName: true, email: true } },
        merchant: { select: { name: true } },
        payoutAccount: true,
      },
    });

    const serialized = orders.map((o) => ({
      ...o,
      amountUsdtMinor: o.amountUsdtMinor.toString(),
      feeMinor: o.feeMinor.toString(),
      amountUsdt: Number(o.amountUsdtMinor) / 1000000,
      feeUsdt: Number(o.feeMinor) / 1000000,
    }));

    return NextResponse.json({ orders: serialized });
  } catch (error) {
    console.error("Admin Orders GET error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
