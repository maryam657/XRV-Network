import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET() {
  try {
    const authCheck = await requireAdminPermission("MANAGE_AFFILIATES");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const commissions = await prisma.affiliateCommission.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        affiliate: { select: { fullName: true, email: true, referralCode: true } },
        sourceUser: { select: { fullName: true, email: true } },
        deal: { select: { dealNumber: true, agreedPriceMinor: true, status: true, property: { select: { title: true } } } },
      },
    });

    const serialized = commissions.map((c) => ({
      ...c,
      dealValueMinor: c.dealValueMinor.toString(),
      commissionMinor: c.commissionMinor.toString(),
      dealValueUsdt: Number(c.dealValueMinor) / 1000000,
      commissionUsdt: Number(c.commissionMinor) / 1000000,
    }));

    return NextResponse.json({ commissions: serialized });
  } catch (error) {
    console.error("Affiliate commissions GET error:", error);
    return NextResponse.json({ error: "Failed to fetch affiliate commissions" }, { status: 500 });
  }
}
