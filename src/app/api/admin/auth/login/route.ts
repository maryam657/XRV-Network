import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { isAdminRole } from "@/lib/rbac";
import { logAdminAction } from "@/lib/audit";
import { isDemoAuthEnabled } from "@/lib/auth";
import {
  sendTransactionalEmail,
  renderAdminOtpEmailHtml,
  getEmailConfigStatus,
} from "@/lib/email-provider";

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

    // If TOTP Authenticator is not enrolled yet, issue a one-time 6-digit Email OTP
    let emailOtpHash: string | undefined;
    let verificationChannel: "TOTP" | "EMAIL_OTP" = "TOTP";
    let emailSent = false;
    let emailError: string | undefined;
    const emailCfg = getEmailConfigStatus();

    if (!user.totpSecret || !user.isTotpEnabled) {
      verificationChannel = "EMAIL_OTP";
      const otpCode = String(crypto.randomInt(100000, 999999));
      emailOtpHash = crypto.createHash("sha256").update(otpCode).digest("hex");

      const mailRes = await sendTransactionalEmail({
        to: user.email,
        subject: "Your XRV Admin Verification Code",
        html: renderAdminOtpEmailHtml({
          fullName: user.fullName,
          otpCode,
        }),
      });
      emailSent = mailRes.ok;
      if (!mailRes.ok) {
        emailError = mailRes.error || "Email provider failed to send verification code.";
        console.error("[ADMIN OTP EMAIL ERROR]", user.email, emailError);
      }

      // Only log OTP in non-live localhost mock mode for local development
      if (!emailCfg.isLive && isDemoAuthEnabled()) {
        console.log(`[LOCAL ADMIN OTP] ${user.email} -> ${otpCode}`);
      }
    }

    // Generate short-lived (5 min) 2FA verification ticket
    const ticket = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        purpose: "ADMIN_2FA_STEP_UP",
        emailOtpHash,
      },
      JWT_SECRET,
      { expiresIn: "5m" }
    );

    await logAdminAction({
      adminId: user.id,
      action: "ADMIN_LOGIN_PASSWORD_VERIFIED",
      targetResource: "AUTH",
      targetId: user.id,
      reason: `Password verified; awaiting ${verificationChannel} verification`,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({
      success: true,
      requires2FA: true,
      verificationChannel,
      emailSent,
      emailError,
      emailProvider: emailCfg.provider,
      emailIsLive: emailCfg.isLive,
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
