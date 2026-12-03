import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  createToken,
  createRefreshToken,
  verifyTotpToken,
  shouldUseSecureCookies,
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, totpCode } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email/phone and password are required." }, { status: 400 });
    }

    const identifier = String(email).trim();
    const cleanEmail = identifier.toLowerCase();

    // Allow sign-in by email OR registered phone number
    const user = await prisma.user.findFirst({
      where: identifier.includes("@")
        ? { email: cleanEmail }
        : { OR: [{ email: cleanEmail }, { phone: identifier }] },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Check active account suspension / block before issuing session
    const activeBlock = await prisma.userRestriction.findFirst({
      where: {
        userId: user.id,
        isActive: true,
        type: { in: ["SUSPEND", "BLOCK"] },
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    if (activeBlock) {
      return NextResponse.json(
        {
          error:
            activeBlock.userNotice ||
            "Your account is currently restricted. Please contact customer support.",
        },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Check TOTP 2FA if enabled
    if (user.isTotpEnabled && user.totpSecret) {
      if (!totpCode) {
        return NextResponse.json({
          requires2FA: true,
          message: "Two-factor authentication code required.",
        }, { status: 200 });
      }

      const isTotpValid = verifyTotpToken(totpCode, user.totpSecret);
      if (!isTotpValid) {
        return NextResponse.json({ error: "Invalid 2FA authentication code." }, { status: 401 });
      }
    }

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "USER_AUTHENTICATED",
        details: "User signed in.",
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      },
    });

    const token = createToken({
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      referralCode: user.referralCode,
    });

    const refreshToken = createRefreshToken({ id: user.id });
    const secureCookie = shouldUseSecureCookies(req);

    const response = NextResponse.json({
      success: true,
      message: "Login successful!",
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        referralCode: user.referralCode,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      maxAge: 15 * 60,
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
  } catch (error: any) {
    console.error("Login error:", error);
    const code = error?.code || "";
    const msg = String(error?.message || "");
    if (
      code === "P1001" ||
      code === "P1003" ||
      code === "P2021" ||
      msg.includes("Unable to open the database") ||
      msg.includes("Environment variable not found: DATABASE_URL")
    ) {
      return NextResponse.json(
        {
          error:
            "Server database is not connected yet. Configure PostgreSQL DATABASE_URL in hosting environment variables and redeploy.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "An unexpected error occurred during login." }, { status: 500 });
  }
}
