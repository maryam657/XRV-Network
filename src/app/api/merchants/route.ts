import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const merchants = await prisma.tradeMerchant.findMany({
      where: { isActive: true },
      orderBy: { completionRate: "desc" },
    });

    const serialized = merchants.map((m) => ({
      ...m,
      minLimitMinor: m.minLimitMinor.toString(),
      maxLimitMinor: m.maxLimitMinor.toString(),
      minLimit: Number(m.minLimitMinor) / 1000000,
      maxLimit: Number(m.maxLimitMinor) / 1000000,
      channels: JSON.parse(m.channels || "[]"),
    }));

    return NextResponse.json({ merchants: serialized });
  } catch (error) {
    console.error("Merchants error:", error);
    return NextResponse.json({ error: "Failed to fetch merchants" }, { status: 500 });
  }
}
