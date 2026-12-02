import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("VIEW_USERS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const user = await prisma.user.findUnique({
      where: { id: params.id },
      include: {
        referrer: { select: { id: true, fullName: true, email: true, referralCode: true } },
        referredUsers: { select: { id: true, fullName: true, email: true, createdAt: true } },
        ledgerAccounts: {
          include: {
            entries: {
              take: 20,
              orderBy: { createdAt: "desc" },
              include: { transaction: true },
            },
          },
        },
        tradeOrders: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
        properties: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
        supportTickets: {
          take: 5,
          orderBy: { createdAt: "desc" },
        },
        adminAuditLogs: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Compute account balances
    const balances: Record<string, { usdt: number; minor: string }> = {};
    for (const acc of user.ledgerAccounts) {
      let minor = BigInt(0);
      for (const entry of acc.entries) {
        if (entry.direction === "CREDIT") minor += entry.amountMinor;
        else if (entry.direction === "DEBIT") minor -= entry.amountMinor;
      }
      balances[acc.accountType] = {
        usdt: Number(minor) / 1000000,
        minor: minor.toString(),
      };
    }

    const serialized = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      referralCode: user.referralCode,
      isEmailVerified: user.isEmailVerified,
      isTotpEnabled: user.isTotpEnabled,
      kycStatus: user.kycStatus,
      kycDocumentUrl: user.kycDocumentUrl,
      kycSelfieUrl: user.kycSelfieUrl,
      country: user.country,
      phone: user.phone,
      depositAddress: user.depositAddress,
      createdAt: user.createdAt,
      referrer: user.referrer,
      referredUsers: user.referredUsers,
      balances,
      properties: user.properties.map((p) => ({
        ...p,
        priceMinor: p.priceMinor.toString(),
      })),
      orders: user.tradeOrders.map((o) => ({
        ...o,
        amountUsdtMinor: o.amountUsdtMinor.toString(),
        feeMinor: o.feeMinor.toString(),
      })),
      supportTickets: user.supportTickets,
    };

    return NextResponse.json({ user: serialized });
  } catch (error) {
    console.error("User 360 error:", error);
    return NextResponse.json({ error: "Failed to fetch user dossier" }, { status: 500 });
  }
}
