import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to the Admin Panel." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const currentPassword = String(body?.currentPassword || "");
    const newPassword = String(body?.newPassword || "");
    const confirmPassword = String(body?.confirmPassword || "");

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirm password do not match." },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: "New password must be different from your current password." },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: admin.id },
      select: { id: true, email: true, passwordHash: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, dbUser.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    const newHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: admin.id },
      data: { passwordHash: newHash },
    });

    await logAdminAction({
      adminId: admin.id,
      action: "ADMIN_PASSWORD_CHANGED",
      targetResource: "AUTH",
      targetId: admin.id,
      reason: "Administrator updated their own login password inside Admin Panel",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({
      success: true,
      message: "Admin password updated successfully! Use your new password next time you sign in.",
    });
  } catch (error) {
    console.error("Admin change password error:", error);
    return NextResponse.json(
      { error: "Failed to change admin password." },
      { status: 500 }
    );
  }
}
