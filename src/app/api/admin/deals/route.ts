import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("RESOLVE_DEALS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status;
    }

    const deals = await prisma.deal.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        property: { select: { title: true, locationCity: true, category: true, images: true } },
        buyer: { select: { fullName: true, email: true } },
        seller: { select: { fullName: true, email: true } },
        commissions: { select: { id: true, affiliateId: true, isPaid: true, isReversed: true, commissionMinor: true } },
      },
    });

    const serialized = deals.map((d) => ({
      ...d,
      agreedPriceMinor: d.agreedPriceMinor.toString(),
      platformFeeMinor: d.platformFeeMinor.toString(),
      agreedPriceDisplay: Number(d.agreedPriceMinor) / 1000000,
      platformFeeDisplay: Number(d.platformFeeMinor) / 1000000,
      commissions: d.commissions.map((c) => ({
        ...c,
        commissionMinor: c.commissionMinor.toString(),
      })),
    }));

    return NextResponse.json({ deals: serialized });
  } catch (error) {
    console.error("Deals GET error:", error);
    return NextResponse.json({ error: "Failed to fetch deals" }, { status: 500 });
  }
}
