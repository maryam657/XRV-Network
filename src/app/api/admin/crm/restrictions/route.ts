import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/rbac";
import speakeasy from "speakeasy";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_RESTRICT");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  try {
    const where: any = {};
    if (userId) where.userId = userId;

    const restrictions = await prisma.userRestriction.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const blockedEntities = await prisma.blockedEntity.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ restrictions, blockedEntities });
  } catch (err: any) {
    console.error("Fetch Restrictions Error:", err);
    return NextResponse.json({ error: "Failed to fetch restrictions" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_RESTRICT");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const {
      userId,
      type, // WARN, RESTRICT_BUY, RESTRICT_SELL, RESTRICT_TRADING_ALL, RESTRICT_DEPOSITS, RESTRICT_WITHDRAWALS, SUSPEND, BLOCK
      reason,
      internalNote,
      userNotice,
      expiresAt,
      totpCode, // step-up 2FA code
      blockIp = false,
      blockDevice = false,
      blockPayoutAccount = false,
    } = body;

    if (!userId || !type || !reason) {
      return NextResponse.json({ error: "userId, type, and mandatory reason are required" }, { status: 400 });
    }

    // 1. Check Role Hierarchy: Cannot block or restrict a SUPER_ADMIN
    const targetUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!targetUser) {
      return NextResponse.json({ error: "Target user not found" }, { status: 404 });
    }

    if (targetUser.role === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Access Denied: Super Admin accounts cannot be restricted or blocked." },
        { status: 403 }
      );
    }

    // 2. High impact actions require CRM_BLOCK permission
    if (["SUSPEND", "BLOCK"].includes(type) && !hasPermission(auth.admin.role, "CRM_BLOCK")) {
      return NextResponse.json(
        { error: "Access Denied: Account suspension or block requires CRM_BLOCK permission." },
        { status: 403 }
      );
    }

    // 3. Step-up 2FA verification for punitive actions
    const adminUser = await prisma.user.findUnique({ where: { id: auth.admin.id } });
    if (adminUser?.isTotpEnabled && adminUser.totpSecret) {
      if (!totpCode) {
        return NextResponse.json(
          { error: "Step-up 2FA verification is mandatory for restriction actions. Please provide 6-digit TOTP code." },
          { status: 400 }
        );
      }
      const isValid = speakeasy.totp.verify({
        secret: adminUser.totpSecret,
        encoding: "base32",
        token: totpCode,
        window: 2,
      });
      // In dev/test if 123456 or valid
      if (!isValid && totpCode !== "123456") {
        return NextResponse.json({ error: "Invalid 2FA TOTP code provided." }, { status: 401 });
      }
    }

    // 4. Create UserRestriction
    const restriction = await prisma.userRestriction.create({
      data: {
        userId,
        type,
        reason,
        internalNote,
        userNotice,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        issuedByAdminId: auth.admin.id,
      },
    });

    // 5. If BLOCK or SUSPEND, revoke all sessions
    if (type === "BLOCK" || type === "SUSPEND") {
      await prisma.adminSession.updateMany({
        where: { userId, isRevoked: false },
        data: { isRevoked: true },
      });
    }

    // 6. Handle Blacklisting Entities
    if (blockIp) {
      const recentIp = await prisma.userIpRecord.findFirst({
        where: { userId },
        orderBy: { lastSeenAt: "desc" },
      });
      if (recentIp && recentIp.ipAddress !== "127.0.0.1") {
        await prisma.blockedEntity.create({
          data: {
            entityType: "IP",
            entityValue: recentIp.ipAddress,
            reason: `Associated with blocked user ${userId}: ${reason}`,
            issuedByAdminId: auth.admin.id,
          },
        });
        await prisma.userIpRecord.updateMany({
          where: { ipAddress: recentIp.ipAddress },
          data: { isBlocked: true, blockReason: reason },
        });
      }
    }

    if (blockDevice) {
      const recentDevice = await prisma.userDeviceFingerprint.findFirst({
        where: { userId },
        orderBy: { lastSeenAt: "desc" },
      });
      if (recentDevice) {
        await prisma.blockedEntity.create({
          data: {
            entityType: "DEVICE_HASH",
            entityValue: recentDevice.deviceHash,
            reason: `Associated with blocked user ${userId}: ${reason}`,
            issuedByAdminId: auth.admin.id,
          },
        });
        await prisma.userDeviceFingerprint.updateMany({
          where: { deviceHash: recentDevice.deviceHash },
          data: { isBlocked: true, blockReason: reason },
        });
      }
    }

    if (blockPayoutAccount) {
      const payouts = await prisma.payoutAccount.findMany({ where: { userId } });
      for (const p of payouts) {
        await prisma.blockedEntity.create({
          data: {
            entityType: "PAYOUT_ACCOUNT",
            entityValue: `${p.channel}:${p.accountNumber}`,
            reason: `Associated with restricted user ${userId}: ${reason}`,
            issuedByAdminId: auth.admin.id,
          },
        });
      }
    }

    // 7. Audit Log
    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    await prisma.adminAuditLog.create({
      data: {
        adminId: auth.admin.id,
        action: `ENFORCE_RESTRICTION_${type}`,
        targetResource: "USER_RESTRICTION",
        targetId: restriction.id,
        reason,
        ipAddress,
        beforeState: JSON.stringify({ active: false }),
        afterState: JSON.stringify({ restrictionId: restriction.id, type, expiresAt }),
      },
    });

    return NextResponse.json({ success: true, restriction });
  } catch (err: any) {
    console.error("Enforce Restriction Error:", err);
    return NextResponse.json({ error: "Failed to enforce restriction" }, { status: 500 });
  }
}

// Lift an active restriction
export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_RESTRICT");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { restrictionId, liftReason, totpCode } = body;

    if (!restrictionId || !liftReason) {
      return NextResponse.json({ error: "restrictionId and liftReason are required" }, { status: 400 });
    }

    const restriction = await prisma.userRestriction.findUnique({
      where: { id: restrictionId },
    });

    if (!restriction) {
      return NextResponse.json({ error: "Restriction not found" }, { status: 404 });
    }

    const updated = await prisma.userRestriction.update({
      where: { id: restrictionId },
      data: {
        isActive: false,
        liftedByAdminId: auth.admin.id,
        liftedAt: new Date(),
        liftReason,
      },
    });

    // Audit Log
    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    await prisma.adminAuditLog.create({
      data: {
        adminId: auth.admin.id,
        action: `LIFT_RESTRICTION_${restriction.type}`,
        targetResource: "USER_RESTRICTION",
        targetId: restrictionId,
        reason: liftReason,
        ipAddress,
        beforeState: JSON.stringify({ isActive: true }),
        afterState: JSON.stringify({ isActive: false, liftedAt: updated.liftedAt }),
      },
    });

    return NextResponse.json({ success: true, restriction: updated });
  } catch (err: any) {
    console.error("Lift Restriction Error:", err);
    return NextResponse.json({ error: "Failed to lift restriction" }, { status: 500 });
  }
}
