import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let settings = await prisma.tradeSetting.findUnique({
      where: { id: "global_trade_settings" },
      select: {
        userProfitPercentage: true,
        profitDistributionActive: true,
        profitNotes: true,
        lastProfitDistributedAt: true,
        usdtPkrRate: true,
        updatedAt: true,
      },
    });

    if (!settings) {
      settings = await prisma.tradeSetting.create({
        data: {
          id: "global_trade_settings",
          userProfitPercentage: 1.5,
          profitDistributionActive: true,
          profitNotes: "Standard platform baseline profit percentage.",
        },
        select: {
          userProfitPercentage: true,
          profitDistributionActive: true,
          profitNotes: true,
          lastProfitDistributedAt: true,
          usdtPkrRate: true,
          updatedAt: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      profitSettings: {
        userProfitPercentage: settings.userProfitPercentage ?? 1.5,
        profitDistributionActive: settings.profitDistributionActive ?? true,
        profitNotes: settings.profitNotes || "",
        lastProfitDistributedAt: settings.lastProfitDistributedAt,
        usdtPkrRate: settings.usdtPkrRate,
        updatedAt: settings.updatedAt,
      },
    });
  } catch (error) {
    console.error("Public profit settings GET error:", error);
    return NextResponse.json({ error: "Failed to fetch profit settings" }, { status: 500 });
  }
}
