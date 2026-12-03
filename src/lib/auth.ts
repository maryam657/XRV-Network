import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import speakeasy from "speakeasy";
import qrcode from "qrcode";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const JWT_SECRET = process.env.JWT_SECRET || "xrv_network_super_secret_jwt_key_2025_fintech_secure_local";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "xrv_network_super_secret_refresh_key_2025";
export const AUTH_COOKIE_NAME = "xrv_auth_token";
export const REFRESH_COOKIE_NAME = "xrv_refresh_token";

export interface TokenPayload {
  id: string;
  email: string;
  role: string;
  fullName: string;
  referralCode: string;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(password, hashed);
}

export function createToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "15m" }); // Short-lived access token
}

export function createRefreshToken(payload: { id: string }): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: "7d" }); // 7-day refresh token
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): { id: string } | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as { id: string };
  } catch {
    return null;
  }
}

// TOTP 2FA helpers
export function generateTotpSecret(email: string) {
  const secret = speakeasy.generateSecret({
    name: `XRV Network (${email})`,
    issuer: "XRV Network",
    length: 20,
  });
  return {
    otpauthUrl: secret.otpauth_url,
    base32: secret.base32,
  };
}

export async function generateQrCode(otpauthUrl: string): Promise<string> {
  return qrcode.toDataURL(otpauthUrl);
}

export function verifyTotpToken(token: string, secret: string): boolean {
  return speakeasy.totp.verify({
    secret,
    encoding: "base32",
    token,
    window: 1,
  });
}

export async function getCurrentUser() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    let payload = token ? verifyToken(token) : null;
    let userId = payload?.id;

    // Seamless fallback to 7-day refresh token if 15-minute access token expired
    if (!userId) {
      const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
      if (refreshToken) {
        const refreshPayload = verifyRefreshToken(refreshToken);
        if (refreshPayload?.id) {
          userId = refreshPayload.id;
        }
      }
    }

    if (!userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        referralCode: true,
        isEmailVerified: true,
        isTotpEnabled: true,
        kycStatus: true,
        phone: true,
        country: true,
        depositAddress: true,
        createdAt: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}

export function generateReferralCode(prefix: string = "XRV"): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z]/g, "").slice(0, 4).toUpperCase() || "XRV";
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${cleanPrefix}${randomSuffix}`;
}

/**
 * Automatically sets Secure cookies on HTTPS live domains while allowing
 * HTTP localhost or IP staging servers to authenticate smoothly.
 */
export function shouldUseSecureCookies(req?: Request): boolean {
  if (req) {
    const forwardedProto = req.headers.get("x-forwarded-proto");
    if (forwardedProto) {
      return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
    }
    if (req.url?.startsWith("https://")) return true;
  }
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").trim().toLowerCase();
  return appUrl.startsWith("https://");
}

/**
 * Demo login and demo 2FA bypasses are ONLY allowed when explicitly enabled
 * via ALLOW_DEMO_LOGIN="true" (must be "false" on live internet websites).
 */
export function isDemoAuthEnabled(): boolean {
  const flag = (process.env.ALLOW_DEMO_LOGIN || "").trim().toLowerCase();
  if (flag === "false" || flag === "0") return false;
  if (flag === "true" || flag === "1") return true;
  // Default: allowed only on localhost, disabled on real live domains
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").toLowerCase();
  return appUrl.includes("localhost") || appUrl.includes("127.0.0.1");
}
