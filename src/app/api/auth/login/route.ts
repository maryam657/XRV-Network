import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createToken, createRefreshToken, verifyTotpToken, AUTH_COOKIE_NAME, REFRESH_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, totpCode } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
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
        details: "User logged into production workstation.",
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
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60,
      path: "/",
    });

    response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "An unexpected error occurred during login." }, { status: 500 });
  }
}
