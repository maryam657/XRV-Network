import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("APPROVE_WITHDRAWALS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status;
    }

    const withdrawals = await prisma.withdrawalRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { fullName: true, email: true, depositAddress: true } },
      },
    });

    const serialized = withdrawals.map((w) => {
      const amountUsdt = Number(w.amountMinor) / 1000000;
      let tier = "TIER_1_AUTO";
      if (amountUsdt > 5000) {
        tier = "TIER_3_DUAL_MAKER_CHECKER";
      } else if (amountUsdt > 100) {
        tier = "TIER_2_SINGLE_ADMIN";
      }

      return {
        ...w,
        amountMinor: w.amountMinor.toString(),
        feeMinor: w.feeMinor.toString(),
        amountUsdt,
        feeUsdt: Number(w.feeMinor) / 1000000,
        tier,
      };
    });

    return NextResponse.json({ withdrawals: serialized });
  } catch (error) {
    console.error("Withdrawals GET error:", error);
    return NextResponse.json({ error: "Failed to fetch withdrawals" }, { status: 500 });
  }
}
