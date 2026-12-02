import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Double-entry ledger balance computation for user accounts
    const accounts = await prisma.ledgerAccount.findMany({
      where: { userId: user.id },
      include: {
        entries: {
          select: { direction: true, amountMinor: true },
        },
      },
    });

    let availableMinor = BigInt(0);
    let lockedEscrowMinor = BigInt(0);
    let pendingWithdrawalMinor = BigInt(0);
    let affiliatePayableMinor = BigInt(0);

    for (const acc of accounts) {
      let balance = BigInt(0);
      for (const entry of acc.entries) {
        if (entry.direction === "CREDIT") {
          balance += entry.amountMinor;
        } else if (entry.direction === "DEBIT") {
          balance -= entry.amountMinor;
        }
      }

      if (acc.accountType === "USER_AVAILABLE") availableMinor = balance;
      else if (acc.accountType === "USER_LOCKED_ESCROW") lockedEscrowMinor = balance;
      else if (acc.accountType === "USER_PENDING_WITHDRAWAL") pendingWithdrawalMinor = balance;
      else if (acc.accountType === "AFFILIATE_PAYABLE") affiliatePayableMinor = balance;
    }

    // Convert micro-units (6 decimals) to standard float representation for display
    const available = Number(availableMinor) / 1000000;
    const locked = Number(lockedEscrowMinor) / 1000000;
    const pendingWithdrawal = Number(pendingWithdrawalMinor) / 1000000;
    const affiliatePayable = Number(affiliatePayableMinor) / 1000000;

    // Mock XRV tokens balance for user
    const xrvTokens = 5000;

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        kycStatus: user.kycStatus,
        isTotpEnabled: user.isTotpEnabled,
      },
      wallet: {
        currency: "USDT",
        available,
        availableMinor: availableMinor.toString(),
        locked,
        lockedMinor: lockedEscrowMinor.toString(),
        total: available + locked,
        pendingWithdrawal,
        affiliatePayable,
        xrvTokens,
      },
    });
  } catch (error) {
    console.error("Wallet balance error:", error);
    return NextResponse.json({ error: "Failed to compute ledger balances" }, { status: 500 });
  }
}
