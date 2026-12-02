import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission, maskEmail, maskPhone, maskIp } from "@/lib/rbac";
import { calculateUserRiskScore, getLifecycleStage } from "@/lib/crm-service";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const userId = params.id;
  const canViewPii = hasPermission(auth.admin.role, "CRM_VIEW_PII");

  try {
    // 1. Fetch User Basic Record
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        referrer: { select: { id: true, fullName: true, email: true, referralCode: true } },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 2. Fetch Risk Score & Explainable Signals
    const riskData = await calculateUserRiskScore(userId);

    // 3. Fetch Trade Orders
    const tradeOrders = await prisma.tradeOrder.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    // 4. Fetch Ledger Accounts & Balances
    const ledgerAccounts = await prisma.ledgerAccount.findMany({
      where: { userId },
      include: {
        entries: {
          take: 20,
          orderBy: { createdAt: "desc" },
          include: { transaction: true },
        },
      },
    });

    // Compute minor units to display
    const walletBalances = ledgerAccounts.map((acc) => {
      let balanceMinor = BigInt(0);
      for (const entry of acc.entries) {
        if (entry.direction === "CREDIT") balanceMinor += entry.amountMinor;
        else balanceMinor -= entry.amountMinor;
      }
      const balanceDecimal = Number(balanceMinor) / 1_000_000;
      return {
        id: acc.id,
        currency: acc.currency,
        type: acc.accountType,
        balanceDisplay: balanceDecimal,
        lockedDisplay: acc.accountType === "USER_LOCKED_ESCROW" ? balanceDecimal : 0,
        availableDisplay: acc.accountType === "USER_AVAILABLE" ? balanceDecimal : 0,
        entries: acc.entries.map((e) => ({
          id: e.id,
          amountDisplay: Number(e.amountMinor) / 1_000_000,
          direction: e.direction,
          description: e.transaction.description,
          referenceType: e.transaction.referenceType,
          createdAt: e.createdAt,
        })),
      };
    });

    // 5. Fetch Deposits & Withdrawals
    const deposits = await prisma.depositRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    const withdrawals = await prisma.withdrawalRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    // 6. Fetch Activity Logs & Visitor Sessions
    const activityLogs = await prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 25,
    });

    const visitorSessions = await prisma.crmVisitorSession.findMany({
      where: { userId },
      orderBy: { startedAt: "desc" },
      take: 15,
      include: {
        events: {
          orderBy: { timestamp: "asc" },
          take: 20,
        },
      },
    });

    // 7. Devices & IPs with Multi-Accounting Detection
    const devices = await prisma.userDeviceFingerprint.findMany({
      where: { userId },
      orderBy: { lastSeenAt: "desc" },
    });

    const ips = await prisma.userIpRecord.findMany({
      where: { userId },
      orderBy: { lastSeenAt: "desc" },
    });

    // Multi-Accounting Detection: Find accounts sharing the same device or IP
    const deviceHashes = devices.map((d) => d.deviceHash);
    const ipList = ips.map((i) => i.ipAddress).filter((ip) => ip !== "127.0.0.1");

    const sharedDeviceUsers =
      deviceHashes.length > 0
        ? await prisma.userDeviceFingerprint.findMany({
            where: {
              deviceHash: { in: deviceHashes },
              userId: { not: userId },
            },
            select: { userId: true, deviceHash: true, lastSeenAt: true },
          })
        : [];

    const sharedIpUsers =
      ipList.length > 0
        ? await prisma.userIpRecord.findMany({
            where: {
              ipAddress: { in: ipList },
              userId: { not: userId },
            },
            select: { userId: true, ipAddress: true, lastSeenAt: true },
          })
        : [];

    // Fetch details of related multi-account users
    const relatedUserIds = Array.from(
      new Set([...sharedDeviceUsers.map((s) => s.userId), ...sharedIpUsers.map((s) => s.userId)])
    );

    const relatedUsers = await prisma.user.findMany({
      where: { id: { in: relatedUserIds } },
      select: { id: true, fullName: true, email: true, kycStatus: true, createdAt: true },
    });

    const multiAccountingMap = relatedUsers.map((ru) => ({
      userId: ru.id,
      fullName: ru.fullName,
      email: canViewPii ? ru.email : maskEmail(ru.email),
      kycStatus: ru.kycStatus,
      sharedVia: sharedDeviceUsers.some((s) => s.userId === ru.id) ? "Hardware Fingerprint" : "IP Address",
      registeredAt: ru.createdAt,
    }));

    // 8. Affiliate Data
    const directReferrals = await prisma.user.findMany({
      where: { referredById: userId },
      select: { id: true, fullName: true, email: true, createdAt: true, kycStatus: true },
    });

    const affiliateCommissions = await prisma.affiliateCommission.findMany({
      where: { affiliateId: userId },
      orderBy: { createdAt: "desc" },
    });

    // 9. Support Tickets
    const supportTickets = await prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    // 10. Notes & Tasks
    const notes = await prisma.crmNote.findMany({
      where: { userId },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    });

    const tasks = await prisma.crmTask.findMany({
      where: { userId },
      orderBy: [{ isCompleted: "asc" }, { dueDate: "asc" }],
    });

    // 11. User Restrictions & Active Bans
    const restrictions = await prisma.userRestriction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    // 12. Audit Logs targeting this user
    const auditLogs = await prisma.adminAuditLog.findMany({
      where: { targetId: userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    // 13. User Tags
    const tagAssignments = await prisma.crmUserTagAssignment.findMany({
      where: { userId },
    });
    const tagIds = tagAssignments.map((t) => t.tagId);
    const tags = await prisma.crmTag.findMany({
      where: { id: { in: tagIds } },
    });

    // 14. Sent Email Deliveries History
    const emailDeliveries = await prisma.crmEmailDelivery.findMany({
      where: { userId },
      include: {
        campaign: {
          select: {
            id: true,
            subject: true,
            fromName: true,
            fromEmail: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    // Lifecycle calculation
    const lifecycle = getLifecycleStage({
      kycStatus: user.kycStatus,
      hasDeposited: deposits.length > 0,
      tradesCount: tradeOrders.length,
      lastActiveDaysAgo: Math.floor(
        (Date.now() - new Date(user.updatedAt).getTime()) / (24 * 60 * 60 * 1000)
      ),
    });

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: canViewPii ? user.email : maskEmail(user.email),
        phone: canViewPii ? user.phone : maskPhone(user.phone),
        role: user.role,
        kycStatus: user.kycStatus,
        isEmailVerified: user.isEmailVerified,
        isTotpEnabled: user.isTotpEnabled,
        country: user.country || "Global",
        referralCode: user.referralCode,
        referrer: user.referrer
          ? {
              ...user.referrer,
              email: canViewPii ? user.referrer.email : maskEmail(user.referrer.email),
            }
          : null,
        createdAt: user.createdAt,
      },
      lifecycle,
      risk: riskData,
      walletBalances,
      trades: tradeOrders.map((t) => ({
        id: t.id,
        orderNumber: t.orderNumber,
        type: t.side,
        amountUsdt: Number(t.amountUsdtMinor) / 1_000_000,
        pricePkr: t.rate,
        fiatAmountPkr: t.fiatAmount,
        paymentMethod: t.paymentChannel,
        status: t.status,
        senderAccountNumber: t.senderAccountNumber,
        senderCashNumber: t.senderCashNumber,
        senderCardNumber: t.senderCardNumber,
        notificationPhone: t.notificationPhone,
        notificationEmail: t.notificationEmail,
        transferReference: t.transferReference,
        notificationSentAt: t.notificationSentAt,
        merchantName: "XRV Liquidity Desk",
        createdAt: t.createdAt,
        completedAt: t.updatedAt,
      })),
      deposits: deposits.map((d) => ({
        id: d.id,
        amountDisplay: Number(d.amountMinor) / 1_000_000,
        currency: "USDT",
        txHash: d.txHash,
        status: d.status,
        createdAt: d.createdAt,
      })),
      withdrawals: withdrawals.map((w) => ({
        id: w.id,
        amountDisplay: Number(w.amountMinor) / 1_000_000,
        currency: "USDT",
        destinationAddress: canViewPii ? w.destinationAddr : (w.destinationAddr ? w.destinationAddr.slice(0, 8) + "..." : "0x..."),
        status: w.status,
        createdAt: w.createdAt,
      })),
      activity: activityLogs,
      visitorSessions,
      devices: devices.map((d) => ({
        ...d,
        lastUsedIp: canViewPii ? d.lastUsedIp : maskIp(d.lastUsedIp),
      })),
      ips: ips.map((i) => ({
        ...i,
        ipAddress: canViewPii ? i.ipAddress : maskIp(i.ipAddress),
      })),
      multiAccounting: multiAccountingMap,
      affiliate: {
        referralCode: user.referralCode,
        directReferralsCount: directReferrals.length,
        directReferrals: directReferrals.map((r) => ({
          ...r,
          email: canViewPii ? r.email : maskEmail(r.email),
        })),
        commissions: affiliateCommissions.map((c) => ({
          id: c.id,
          amountDisplay: Number(c.commissionMinor) / 1_000_000,
          currency: "USDT",
          status: c.isPaid ? "PAID" : "PENDING",
          dealId: c.dealId,
          createdAt: c.createdAt,
        })),
      },
      supportTickets,
      notes,
      tasks,
      restrictions,
      auditLogs,
      tags,
      emailDeliveries,
      canViewPii,
    });
  } catch (err: any) {
    console.error("User 360 Fetch Error:", err);
    return NextResponse.json({ error: "Failed to load User 360 profile" }, { status: 500 });
  }
}
