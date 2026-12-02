import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission, maskEmail } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.toLowerCase() || "";
  const kycFilter = searchParams.get("kyc");
  const sortBy = searchParams.get("sortBy") || "volume"; // volume, orders, ltv, lastTrade

  const canViewPii = hasPermission(auth.admin.role, "CRM_VIEW_PII");

  try {
    // 1. Fetch all trade orders
    const orders = await prisma.tradeOrder.findMany({
      select: {
        id: true,
        userId: true,
        side: true, // BUY or SELL
        amountUsdtMinor: true,
        rate: true,
        fiatAmount: true,
        status: true,
        createdAt: true,
      },
    });

    // 2. Fetch users who traded
    const traderUserIds = Array.from(new Set(orders.map((o) => o.userId)));

    const users = await prisma.user.findMany({
      where: { id: { in: traderUserIds } },
      select: {
        id: true,
        email: true,
        fullName: true,
        kycStatus: true,
        country: true,
        createdAt: true,
      },
    });

    // 3. Fetch risk scores and active restrictions for these traders
    const riskScores = await prisma.crmRiskScore.findMany({
      where: { userId: { in: traderUserIds } },
    });
    const riskMap = new Map(riskScores.map((r) => [r.userId, r]));

    const activeRestrictions = await prisma.userRestriction.findMany({
      where: { userId: { in: traderUserIds }, isActive: true },
    });
    const restrictionSet = new Set(activeRestrictions.map((r) => r.userId));

    // 4. Aggregate metrics per user
    const userOrderMap = new Map<string, typeof orders>();
    for (const order of orders) {
      const existing = userOrderMap.get(order.userId) || [];
      existing.push(order);
      userOrderMap.set(order.userId, existing);
    }

    const traderList = users.map((u) => {
      const userOrders = userOrderMap.get(u.id) || [];
      let totalBuyVolume = 0;
      let totalSellVolume = 0;
      let completedOrders = 0;
      let cancelledOrders = 0;
      let disputedOrders = 0;

      let firstTradeDate: Date | null = null;
      let lastTradeDate: Date | null = null;

      for (const ord of userOrders) {
        const vol = Number(ord.amountUsdtMinor) / 1_000_000;
        if (ord.side === "BUY") totalBuyVolume += vol;
        else totalSellVolume += vol;

        if (ord.status === "COMPLETED") completedOrders++;
        else if (ord.status === "CANCELLED") cancelledOrders++;
        else if (ord.status === "DISPUTED") disputedOrders++;

        if (!firstTradeDate || ord.createdAt < firstTradeDate) firstTradeDate = ord.createdAt;
        if (!lastTradeDate || ord.createdAt > lastTradeDate) lastTradeDate = ord.createdAt;
      }

      const totalVolume = totalBuyVolume + totalSellVolume;
      const orderCount = userOrders.length;
      const avgOrderSize = orderCount > 0 ? totalVolume / orderCount : 0;
      const netPosition = totalBuyVolume - totalSellVolume;
      // Fee revenue estimation (0.5% protocol spread/fee)
      const estimatedLtv = totalVolume * 0.005;
      const completionRate = orderCount > 0 ? Math.round((completedOrders / orderCount) * 100) : 0;

      const risk = riskMap.get(u.id);

      return {
        userId: u.id,
        fullName: u.fullName,
        email: canViewPii ? u.email : maskEmail(u.email),
        kycStatus: u.kycStatus,
        country: u.country || "Global",
        totalVolume,
        totalBuyVolume,
        totalSellVolume,
        orderCount,
        completedOrders,
        cancelledOrders,
        disputedOrders,
        completionRate,
        avgOrderSize,
        netPosition,
        estimatedLtv,
        firstTradeDate,
        lastTradeDate,
        registeredAt: u.createdAt,
        riskScore: risk?.score ?? 15,
        riskBand: risk?.riskBand ?? "LOW",
        isRestricted: restrictionSet.has(u.id),
      };
    });

    // 5. Apply Filters
    let filtered = traderList;
    if (kycFilter && kycFilter !== "ALL") {
      filtered = filtered.filter((t) => t.kycStatus === kycFilter);
    }
    if (search) {
      filtered = filtered.filter(
        (t) =>
          t.fullName.toLowerCase().includes(search) ||
          t.email.toLowerCase().includes(search) ||
          t.country.toLowerCase().includes(search)
      );
    }

    // 6. Sort
    filtered.sort((a, b) => {
      if (sortBy === "orders") return b.orderCount - a.orderCount;
      if (sortBy === "ltv") return b.estimatedLtv - a.estimatedLtv;
      if (sortBy === "lastTrade") {
        const dateA = a.lastTradeDate ? new Date(a.lastTradeDate).getTime() : 0;
        const dateB = b.lastTradeDate ? new Date(b.lastTradeDate).getTime() : 0;
        return dateB - dateA;
      }
      return b.totalVolume - a.totalVolume; // default
    });

    const totalDeskVolume = traderList.reduce((acc, t) => acc + t.totalVolume, 0);
    const totalDeskLtv = traderList.reduce((acc, t) => acc + t.estimatedLtv, 0);

    return NextResponse.json({
      traders: filtered,
      totalTraders: traderList.length,
      totalDeskVolume,
      totalDeskLtv,
    });
  } catch (err: any) {
    console.error("CRM Traders Error:", err);
    return NextResponse.json({ error: "Failed to fetch traders" }, { status: 500 });
  }
}
