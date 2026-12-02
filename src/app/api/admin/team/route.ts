import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";
import { isAdminRole, AdminRole } from "@/lib/rbac";

export async function GET() {
  try {
    const authCheck = await requireAdminPermission("MANAGE_ADMINS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const admins = await prisma.user.findMany({
      where: {
        role: {
          in: [
            "SUPER_ADMIN",
            "ADMIN",
            "FINANCE_ADMIN",
            "KYC_REVIEWER",
            "LISTING_MODERATOR",
            "SUPPORT_AGENT",
          ],
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isTotpEnabled: true,
        createdAt: true,
      },
    });

    const invites = await prisma.adminInvite.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ admins, invites });
  } catch (error) {
    console.error("Admin team GET error:", error);
    return NextResponse.json({ error: "Failed to fetch admin team" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_ADMINS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { email, fullName, role, temporaryPassword, reason } = await req.json();

    if (!email || !fullName || !role || !temporaryPassword) {
      return NextResponse.json(
        { error: "Email, full name, RBAC role, and temporary password are required" },
        { status: 400 }
      );
    }

    if (!isAdminRole(role)) {
      return NextResponse.json({ error: "Invalid administrative role" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(temporaryPassword, 10);
    const referralCode = `ADM_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const newAdmin = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        fullName,
        role,
        passwordHash,
        referralCode,
        isEmailVerified: true,
      },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "ADMIN_PROVISIONED",
      targetResource: "ADMIN_TEAM",
      targetId: newAdmin.id,
      reason: reason || `Provisioned new admin with role ${role}`,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      afterState: { email, role, fullName },
    });

    return NextResponse.json({
      success: true,
      message: `Admin ${fullName} provisioned with role ${role}.`,
      admin: { id: newAdmin.id, email: newAdmin.email, role: newAdmin.role },
    });
  } catch (error: any) {
    console.error("Admin provision error:", error);
    if (error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to provision admin" }, { status: 500 });
  }
}
