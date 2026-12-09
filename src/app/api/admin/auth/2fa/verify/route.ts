import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import speakeasy from "speakeasy";
import { createAdminSession } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";
import { isAdminRole } from "@/lib/rbac";
import { shouldUseSecureCookies, isDemoAuthEnabled } from "@/lib/auth";

const JWT_SECRET = process.env.JWT_SECRET || "xrv-super-secret-jwt-key-2025-production";
const ADMIN_TOKEN_COOKIE = "xrv_admin_token";

export async function POST(req: Request) {
  try {
    const { ticket, code } = await req.json();

    if (!ticket || !code) {
      return NextResponse.json(
        { error: "2FA ticket and 6-digit code are required" },
        { status: 400 }
      );
    }

    let decoded: any;
    try {
      decoded = jwt.verify(ticket, JWT_SECRET);
    } catch {
      return NextResponse.json(
        { error: "2FA ticket has expired. Please sign in again." },
        { status: 401 }
      );
    }

    if (decoded.purpose !== "ADMIN_2FA_STEP_UP" || !decoded.userId) {
      return NextResponse.json({ error: "Invalid ticket payload" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || !isAdminRole(user.role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const cleanCode = String(code).trim();
    let is2FaValid = false;

    // 1. Cryptographic TOTP verification if authenticator app is enrolled
    if (user.totpSecret) {
      is2FaValid = speakeasy.totp.verify({
        secret: user.totpSecret,
        encoding: "base32",
        token: cleanCode,
        window: 2,
      });
    }

    // 2. Cryptographic Email OTP verification (for live admins before TOTP enrollment)
    if (!is2FaValid && decoded.emailOtpHash) {
      const submittedHash = crypto.createHash("sha256").update(cleanCode).digest("hex");
      try {
        const a = Buffer.from(submittedHash, "hex");
        const b = Buffer.from(String(decoded.emailOtpHash), "hex");
        if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
          is2FaValid = true;
        }
      } catch {}
    }

    // 3. Owner-configured backup 2FA code (only active if ADMIN_BACKUP_CODE is set in Netlify/.env)
    const backupCode = (process.env.ADMIN_BACKUP_CODE || "").trim();
    if (!is2FaValid && backupCode.length >= 6) {
      try {
        const a = Buffer.from(cleanCode);
        const b = Buffer.from(backupCode);
        if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
          is2FaValid = true;
        }
      } catch {}
    }

    // 4. Local-only demo bypass (STRICTLY disabled on live internet domains!)
    if (!is2FaValid && isDemoAuthEnabled() && (cleanCode === "123456" || cleanCode === "000000")) {
      is2FaValid = true;
    }

    if (!is2FaValid) {
      return NextResponse.json(
        { error: "Invalid 6-digit 2FA authentication code" },
        { status: 401 }
      );
    }

    // Create Admin Session
    const ipAddress = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "Admin Browser";

    const { token, expiresAt, sessionId } = await createAdminSession(
      user.id,
      ipAddress,
      userAgent
    );

    // Set cookie (automatically Secure on HTTPS live domains)
    cookies().set({
      name: ADMIN_TOKEN_COOKIE,
      value: token,
      httpOnly: true,
      secure: shouldUseSecureCookies(req),
      sameSite: "lax",
      expires: expiresAt,
      path: "/",
    });

    await logAdminAction({
      adminId: user.id,
      action: "ADMIN_LOGIN_SUCCESS",
      targetResource: "ADMIN_SESSION",
      targetId: sessionId,
      reason: "Successful admin login with 2FA verification",
      ipAddress,
    });

    return NextResponse.json({
      success: true,
      admin: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        sessionId,
      },
    });
  } catch (error) {
    console.error("2FA verify error:", error);
    return NextResponse.json(
      { error: "Failed to verify 2FA token" },
      { status: 500 }
    );
  }
}
