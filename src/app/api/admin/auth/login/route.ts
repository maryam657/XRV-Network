import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { isAdminRole } from "@/lib/rbac";
import { logAdminAction } from "@/lib/audit";

const JWT_SECRET = process.env.JWT_SECRET || "xrv-super-secret-jwt-key-2025-production";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    // Zero disclosure on failure
    if (!user || !isAdminRole(user.role)) {
      return NextResponse.json(
        { error: "Invalid administrative credentials" },
        { status: 403 }
      );
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid administrative credentials" },
        { status: 403 }
      );
    }

    // Generate short-lived (5 min) 2FA verification ticket
    const ticket = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        purpose: "ADMIN_2FA_STEP_UP",
      },
      JWT_SECRET,
      { expiresIn: "5m" }
    );

    await logAdminAction({
      adminId: user.id,
      action: "ADMIN_LOGIN_PASSWORD_VERIFIED",
      targetResource: "AUTH",
      targetId: user.id,
      reason: "Password verified; awaiting mandatory TOTP 2FA",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({
      success: true,
      requires2FA: true,
      ticket,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
      isTotpEnabled: user.isTotpEnabled,
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Authentication service unavailable" },
      { status: 500 }
    );
  }
}
