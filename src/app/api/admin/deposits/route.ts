import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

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

    const deposits = await prisma.depositRecord.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { fullName: true, email: true, depositAddress: true } },
      },
    });

    const serialized = deposits.map((d) => ({
      ...d,
      amountMinor: d.amountMinor.toString(),
      blockNumber: d.blockNumber.toString(),
      amountUsdt: Number(d.amountMinor) / 1000000,
    }));

    return NextResponse.json({ deposits: serialized });
  } catch (error) {
    console.error("Deposits GET error:", error);
    return NextResponse.json({ error: "Failed to fetch deposits" }, { status: 500 });
  }
}
