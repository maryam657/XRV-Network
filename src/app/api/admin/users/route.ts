import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("VIEW_USERS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const role = searchParams.get("role");
    const kycStatus = searchParams.get("kycStatus");

    const where: any = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { referralCode: { contains: search } },
      ];
    }

    if (role && role !== "ALL") {
      where.role = role;
    }

    if (kycStatus && kycStatus !== "ALL") {
      where.kycStatus = kycStatus;
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        referralCode: true,
        isEmailVerified: true,
        isTotpEnabled: true,
        kycStatus: true,
        country: true,
        createdAt: true,
        referrer: {
          select: { fullName: true, referralCode: true },
        },
        ledgerAccounts: {
          where: { accountType: "USER_AVAILABLE", currency: "USDT" },
          select: {
            id: true,
            entries: {
              select: { direction: true, amountMinor: true },
            },
          },
        },
        _count: {
          select: { referredUsers: true, properties: true, tradeOrders: true, supportTickets: true },
        },
      },
    });

    const serializedUsers = users.map((u) => {
      // Calculate balance in micro-units
      let balanceMinor = BigInt(0);
      const acc = u.ledgerAccounts[0];
      if (acc && acc.entries) {
        for (const entry of acc.entries) {
          if (entry.direction === "CREDIT") balanceMinor += entry.amountMinor;
          else if (entry.direction === "DEBIT") balanceMinor -= entry.amountMinor;
        }
      }

      return {
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        referralCode: u.referralCode,
        isEmailVerified: u.isEmailVerified,
        isTotpEnabled: u.isTotpEnabled,
        kycStatus: u.kycStatus,
        country: u.country,
        createdAt: u.createdAt,
        referrer: u.referrer,
        counts: u._count,
        balanceUsdt: Number(balanceMinor) / 1000000,
        balanceMinor: balanceMinor.toString(),
      };
    });

    return NextResponse.json({ users: serializedUsers });
  } catch (error) {
    console.error("Admin Users GET error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_USERS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const body = await req.json();
    const { userId, role, kycStatus, reason } = body;

    if (!userId || !reason) {
      return NextResponse.json(
        { error: "User ID and justification reason are strictly required for administrative audit" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updateData: any = {};
    if (role) updateData.role = role;
    if (kycStatus) updateData.kycStatus = kycStatus;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "USER_MODIFIED",
      targetResource: "USER",
      targetId: userId,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { role: existingUser.role, kycStatus: existingUser.kycStatus },
      afterState: { role: updated.role, kycStatus: updated.kycStatus },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error) {
    console.error("Admin User PATCH error:", error);
    return NextResponse.json({ error: "Failed to update user profile" }, { status: 500 });
  }
}
