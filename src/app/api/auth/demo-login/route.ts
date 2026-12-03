import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createToken,
  createRefreshToken,
  hashPassword,
  shouldUseSecureCookies,
  isDemoAuthEnabled,
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    if (!isDemoAuthEnabled()) {
      return NextResponse.json(
        { error: "Demo login is disabled in live production mode. Please sign in with your account." },
        { status: 403 }
      );
    }
    let user = await prisma.user.findFirst({
      where: { email: "test-trader@xrvnetwork.com" },
    });

    if (!user) {
      const passwordHash = await hashPassword("TestTrader@2025!");
      user = await prisma.user.create({
        data: {
          fullName: "Verified Test Trader",
          email: "test-trader@xrvnetwork.com",
          phone: "03001234567",
          passwordHash,
          referralCode: "XRV7777",
          role: "USER",
          kycStatus: "APPROVED",
          isEmailVerified: true,
        },
      });

      // Ensure user has ledger accounts
      const accounts = ["USER_AVAILABLE", "USER_LOCKED_ESCROW", "USER_PENDING_WITHDRAWAL"];
      for (const accountType of accounts) {
        await prisma.ledgerAccount.upsert({
          where: {
            userId_accountType_currency: {
              userId: user.id,
              accountType,
              currency: "USDT",
            },
          },
          update: {},
          create: {
            userId: user.id,
            accountType,
            currency: "USDT",
          },
        });
      }
    }

    const token = createToken({
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      referralCode: user.referralCode,
    });

    const refreshToken = createRefreshToken({ id: user.id });

    const response = NextResponse.json({
      success: true,
      message: "Signed in as Test Trader (Demo / Testnet Mode)",
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        kycStatus: user.kycStatus,
      },
    });

    const secureCookie = shouldUseSecureCookies(req);

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days in dev/test
      path: "/",
    });

    response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Demo login error:", error);
    return NextResponse.json({ error: "Failed to authenticate test trader" }, { status: 500 });
  }
}
