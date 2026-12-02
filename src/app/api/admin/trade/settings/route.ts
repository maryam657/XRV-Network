import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let settings = await prisma.tradeSetting.findUnique({
      where: { id: "global_trade_settings" },
    });

    if (!settings) {
      settings = await prisma.tradeSetting.create({
        data: {
          id: "global_trade_settings",
          usdtPkrRate: 280.0,
          usdtUsdRate: 1.0,
          usdtEurRate: 0.92,
          feePercentage: 0.5,
          userProfitPercentage: 1.5,
          profitDistributionActive: true,
          profitNotes: "Standard platform baseline profit percentage.",
        },
      });
    }

    return NextResponse.json({
      settings: {
        ...settings,
        userProfitPercentage: settings.userProfitPercentage ?? 1.5,
        profitDistributionActive: settings.profitDistributionActive ?? true,
        profitNotes: settings.profitNotes || "",
        lastProfitDistributedAt: settings.lastProfitDistributedAt,
        minBuyUsdt: Number(settings.minBuyUsdtMinor) / 1000000,
        maxBuyUsdt: Number(settings.maxBuyUsdtMinor) / 1000000,
        minSellUsdt: Number(settings.minSellUsdtMinor) / 1000000,
        maxSellUsdt: Number(settings.maxSellUsdtMinor) / 1000000,
        minBuyUsdtMinor: settings.minBuyUsdtMinor.toString(),
        maxBuyUsdtMinor: settings.maxBuyUsdtMinor.toString(),
        minSellUsdtMinor: settings.minSellUsdtMinor.toString(),
        maxSellUsdtMinor: settings.maxSellUsdtMinor.toString(),
      },
    });
  } catch (error) {
    console.error("Trade settings GET error:", error);
    return NextResponse.json({ error: "Failed to fetch trade settings" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    // Check either admin portal token or user session with ADMIN/SUPER_ADMIN role
    const adminSession = await getAuthenticatedAdmin();
    const userSession = await getCurrentUser();

    const isAdmin =
      (adminSession && ["SUPER_ADMIN", "ADMIN", "FINANCE_ADMIN"].includes(adminSession.role)) ||
      (userSession && ["SUPER_ADMIN", "ADMIN"].includes(userSession.role));

    if (!isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges (MANAGE_SETTINGS) required." },
        { status: 403 }
      );
    }

    const adminId = adminSession?.id || userSession?.id || "system_admin";
    const body = await req.json();
    const {
      userProfitPercentage,
      profitDistributionActive,
      profitNotes,
      usdtPkrRate,
      usdtUsdRate,
      usdtEurRate,
      feePercentage,
      minBuyUsdt,
      maxBuyUsdt,
      minSellUsdt,
      maxSellUsdt,
      isTradingEnabled,
      reason,
    } = body;

    const current = await prisma.tradeSetting.findUnique({
      where: { id: "global_trade_settings" },
    });

    // Validate userProfitPercentage if provided
    let cleanProfitPct: number | undefined = undefined;
    if (typeof userProfitPercentage === "number" || typeof userProfitPercentage === "string") {
      const parsed = parseFloat(String(userProfitPercentage));
      if (isNaN(parsed) || parsed < 0 || parsed > 100) {
        return NextResponse.json(
          { error: "User profit percentage must be a valid percentage between 0% and 100%." },
          { status: 400 }
        );
      }
      cleanProfitPct = Math.round(parsed * 100) / 100; // Round to 2 decimal places
    }

    const updateData: any = {};
    if (cleanProfitPct !== undefined) updateData.userProfitPercentage = cleanProfitPct;
    if (typeof profitDistributionActive === "boolean") updateData.profitDistributionActive = profitDistributionActive;
    if (typeof profitNotes === "string") updateData.profitNotes = profitNotes.trim();
    if (typeof usdtPkrRate === "number") updateData.usdtPkrRate = usdtPkrRate;
    if (typeof usdtUsdRate === "number") updateData.usdtUsdRate = usdtUsdRate;
    if (typeof usdtEurRate === "number") updateData.usdtEurRate = usdtEurRate;
    if (typeof feePercentage === "number") updateData.feePercentage = feePercentage;
    if (typeof minBuyUsdt === "number") updateData.minBuyUsdtMinor = BigInt(Math.round(minBuyUsdt * 1000000));
    if (typeof maxBuyUsdt === "number") updateData.maxBuyUsdtMinor = BigInt(Math.round(maxBuyUsdt * 1000000));
    if (typeof minSellUsdt === "number") updateData.minSellUsdtMinor = BigInt(Math.round(minSellUsdt * 1000000));
    if (typeof maxSellUsdt === "number") updateData.maxSellUsdtMinor = BigInt(Math.round(maxSellUsdt * 1000000));
    if (typeof isTradingEnabled === "boolean") updateData.isTradingEnabled = isTradingEnabled;

    const updated = await prisma.tradeSetting.upsert({
      where: { id: "global_trade_settings" },
      update: updateData,
      create: {
        id: "global_trade_settings",
        ...updateData,
      },
    });

    // Write audit log entry for traceability
    try {
      await prisma.adminAuditLog.create({
        data: {
          adminId,
          action: "UPDATE_USER_PROFIT_PERCENTAGE",
          targetResource: "SETTINGS",
          targetId: "global_trade_settings",
          reason: reason || `Updated user profit percentage to ${cleanProfitPct ?? updated.userProfitPercentage}%`,
          beforeState: JSON.stringify(current || {}),
          afterState: JSON.stringify(updated),
        },
      });
    } catch (auditErr) {
      console.warn("Audit log notice:", auditErr);
    }

    return NextResponse.json({
      success: true,
      message: `User profit percentage set to ${updated.userProfitPercentage}% successfully!`,
      settings: {
        ...updated,
        minBuyUsdt: Number(updated.minBuyUsdtMinor) / 1000000,
        maxBuyUsdt: Number(updated.maxBuyUsdtMinor) / 1000000,
        minSellUsdt: Number(updated.minSellUsdtMinor) / 1000000,
        maxSellUsdt: Number(updated.maxSellUsdtMinor) / 1000000,
        minBuyUsdtMinor: updated.minBuyUsdtMinor.toString(),
        maxBuyUsdtMinor: updated.maxBuyUsdtMinor.toString(),
        minSellUsdtMinor: updated.minSellUsdtMinor.toString(),
        maxSellUsdtMinor: updated.maxSellUsdtMinor.toString(),
      },
    });
  } catch (error) {
    console.error("Trade settings PATCH error:", error);
    return NextResponse.json({ error: "Failed to update trade settings" }, { status: 500 });
  }
}
