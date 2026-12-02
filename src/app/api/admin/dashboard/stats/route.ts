import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    // Parallel aggregate queries
    const [
      totalUsers,
      newUsersToday,
      activeProperties,
      pendingProperties,
      totalDeals,
      pendingKycCount,
      pendingWithdrawalsCount,
      openSupportTickets,
      todayOrders,
      killSwitches,
      totalCommissions,
      tradeSettings,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.property.count({ where: { status: "APPROVED" } }),
      prisma.property.count({ where: { status: "PENDING_REVIEW" } }),
      prisma.deal.count(),
      prisma.user.count({ where: { kycStatus: "PENDING" } }),
      prisma.withdrawalRequest.count({
        where: { status: { in: ["PENDING_REVIEW", "PENDING_MAKER_CHECKER"] } },
      }),
      prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      prisma.tradeOrder.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.systemKillSwitch.findUnique({ where: { id: "global_kill_switches" } }),
      prisma.affiliateCommission.aggregate({
        _sum: { commissionMinor: true },
        where: { isPaid: true },
      }),
      prisma.tradeSetting.findUnique({ where: { id: "global_trade_settings" } }),
    ]);

    // Mock trend analytics for Recharts
    const trendData = [
      { day: "Mon", users: 12, volumeUsdt: 4200, orders: 8 },
      { day: "Tue", users: 18, volumeUsdt: 6800, orders: 14 },
      { day: "Wed", users: 24, volumeUsdt: 9500, orders: 20 },
      { day: "Thu", users: 19, volumeUsdt: 8100, orders: 17 },
      { day: "Fri", users: 31, volumeUsdt: 14200, orders: 29 },
      { day: "Sat", users: 28, volumeUsdt: 12300, orders: 24 },
      { day: "Sun", users: totalUsers, volumeUsdt: 16800, orders: 35 },
    ];

    const dealsBreakdown = [
      { name: "Approved", value: activeProperties, fill: "#10B981" },
      { name: "Pending", value: pendingProperties, fill: "#F59E0B" },
      { name: "Deals Closed", value: totalDeals || 1, fill: "#8B5CF6" },
    ];

    return NextResponse.json({
      kpis: {
        totalUsers,
        newUsersToday,
        activeProperties,
        pendingProperties,
        totalDeals,
        pendingKycCount,
        pendingWithdrawalsCount,
        openSupportTickets,
        todayOrders,
        totalCommissionsMinor: (totalCommissions._sum.commissionMinor || BigInt(0)).toString(),
        userProfitPercentage: tradeSettings?.userProfitPercentage ?? 1.5,
        profitDistributionActive: tradeSettings?.profitDistributionActive ?? true,
      },
      killSwitches: killSwitches || {
        withdrawalsPaused: false,
        depositsPaused: false,
        tradeOrdersPaused: false,
        maintenanceMode: false,
      },
      trendData,
      dealsBreakdown,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ error: "Failed to load dashboard metrics" }, { status: 500 });
  }
}
