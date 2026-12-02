import { prisma } from "@/lib/prisma";

export interface RiskSignalResult {
  code: string;
  label: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  points: number;
  description: string;
}

/**
 * Calculates rule-based, explainable risk score (0-100) for a given user.
 */
export async function calculateUserRiskScore(userId: string): Promise<{
  score: number;
  riskBand: "LOW" | "MEDIUM" | "HIGH";
  signals: RiskSignalResult[];
}> {
  const signals: RiskSignalResult[] = [];
  let score = 0;

  // 1. Check Multi-Accounting (shared device or shared IP across other users)
  const userFingerprints = await prisma.userDeviceFingerprint.findMany({
    where: { userId },
    select: { deviceHash: true },
  });
  const deviceHashes = userFingerprints.map((f) => f.deviceHash);

  if (deviceHashes.length > 0) {
    const sharedDevices = await prisma.userDeviceFingerprint.findMany({
      where: {
        deviceHash: { in: deviceHashes },
        userId: { not: userId },
      },
      select: { userId: true },
      distinct: ["userId"],
    });

    if (sharedDevices.length > 0) {
      signals.push({
        code: "SHARED_DEVICE",
        label: "Shared Device Fingerprint",
        severity: "HIGH",
        points: 35,
        description: `Device fingerprint shared with ${sharedDevices.length} other registered account(s).`,
      });
      score += 35;
    }
  }

  // 2. Check Shared IP addresses
  const userIps = await prisma.userIpRecord.findMany({
    where: { userId },
    select: { ipAddress: true },
  });
  const ipList = userIps.map((i) => i.ipAddress).filter((ip) => ip !== "127.0.0.1");

  if (ipList.length > 0) {
    const sharedIps = await prisma.userIpRecord.findMany({
      where: {
        ipAddress: { in: ipList },
        userId: { not: userId },
      },
      select: { userId: true },
      distinct: ["userId"],
    });

    if (sharedIps.length >= 2) {
      signals.push({
        code: "SHARED_IP_MULTIPLE",
        label: "Shared IP Address (Multiple Users)",
        severity: "MEDIUM",
        points: 20,
        description: `IP address shared with ${sharedIps.length} other user account(s).`,
      });
      score += 20;
    }
  }

  // 3. KYC Status check
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { kycStatus: true, isEmailVerified: true, isTotpEnabled: true },
  });

  if (user) {
    if (user.kycStatus === "REJECTED") {
      signals.push({
        code: "KYC_REJECTED",
        label: "KYC Rejected",
        severity: "HIGH",
        points: 30,
        description: "User KYC identity verification was previously rejected.",
      });
      score += 30;
    } else if (user.kycStatus === "NOT_SUBMITTED") {
      signals.push({
        code: "KYC_UNVERIFIED",
        label: "Unverified Identity",
        severity: "LOW",
        points: 10,
        description: "User has not submitted identity documentation.",
      });
      score += 10;
    }

    if (!user.isTotpEnabled) {
      signals.push({
        code: "2FA_DISABLED",
        label: "Two-Factor Auth Inactive",
        severity: "LOW",
        points: 5,
        description: "2FA is not enabled on this account.",
      });
      score += 5;
    }
  }

  // 4. Trade Disputed / Cancelled Orders check
  const orders = await prisma.tradeOrder.findMany({
    where: { userId },
    select: { status: true },
  });

  const disputedOrders = orders.filter((o) => o.status === "DISPUTED").length;
  if (disputedOrders > 0) {
    signals.push({
      code: "DISPUTED_ORDERS",
      label: "Trade Order Disputes",
      severity: "HIGH",
      points: Math.min(30, disputedOrders * 15),
      description: `User was party to ${disputedOrders} disputed trade order(s).`,
    });
    score += Math.min(30, disputedOrders * 15);
  }

  // 5. Active Restrictions check
  const activeRestrictions = await prisma.userRestriction.count({
    where: { userId, isActive: true },
  });
  if (activeRestrictions > 0) {
    signals.push({
      code: "ACTIVE_RESTRICTION",
      label: "Enforced Account Restriction",
      severity: "HIGH",
      points: 25,
      description: `Account currently has ${activeRestrictions} active administrative restriction(s).`,
    });
    score += 25;
  }

  // Cap score at 100
  const finalScore = Math.min(100, Math.max(0, score));
  let riskBand: "LOW" | "MEDIUM" | "HIGH" = "LOW";
  if (finalScore >= 70) riskBand = "HIGH";
  else if (finalScore >= 35) riskBand = "MEDIUM";

  // Upsert risk score in database cache
  await prisma.crmRiskScore.upsert({
    where: { userId },
    create: {
      userId,
      score: finalScore,
      riskBand,
      signalFlags: JSON.stringify(signals),
    },
    update: {
      score: finalScore,
      riskBand,
      signalFlags: JSON.stringify(signals),
      updatedAt: new Date(),
    },
  }).catch(() => null);

  return { score: finalScore, riskBand, signals };
}

/**
 * Calculates customer lifecycle stage
 */
export function getLifecycleStage(user: {
  kycStatus: string;
  hasDeposited?: boolean;
  tradesCount?: number;
  lastActiveDaysAgo?: number;
}): { stage: string; color: string; label: string } {
  if (user.tradesCount && user.tradesCount > 0) {
    if (user.lastActiveDaysAgo && user.lastActiveDaysAgo > 60) {
      return { stage: "DORMANT_TRADER", color: "text-amber-400 bg-amber-500/10 border-amber-500/30", label: "Dormant Trader" };
    }
    return { stage: "ACTIVE_TRADER", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", label: "Active Trader" };
  }

  if (user.hasDeposited) {
    return { stage: "FUNDED_NON_TRADER", color: "text-blue-400 bg-blue-500/10 border-blue-500/30", label: "Funded User" };
  }

  if (user.kycStatus === "APPROVED") {
    return { stage: "KYC_VERIFIED", color: "text-purple-400 bg-purple-500/10 border-purple-500/30", label: "KYC Verified" };
  }

  if (user.kycStatus === "PENDING") {
    return { stage: "KYC_PENDING", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", label: "KYC Submitted" };
  }

  if (user.lastActiveDaysAgo && user.lastActiveDaysAgo > 90) {
    return { stage: "CHURNED", color: "text-rose-400 bg-rose-500/10 border-rose-500/30", label: "Churned" };
  }

  return { stage: "REGISTERED", color: "text-slate-400 bg-slate-500/10 border-slate-500/30", label: "Registered User" };
}
