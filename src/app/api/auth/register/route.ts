import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  createToken,
  createRefreshToken,
  generateReferralCode,
  shouldUseSecureCookies,
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from "@/lib/auth";
import { sendTransactionalEmail, renderWelcomeEmailHtml } from "@/lib/email-provider";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fullName, email, password, confirmPassword, referralCode } = body;

    if (!fullName || !email || !password) {
      return NextResponse.json({ error: "All required fields must be provided." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters long for production security." }, { status: 400 });
    }

    if (confirmPassword && password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return NextResponse.json({ error: "An account with this email address already exists." }, { status: 409 });
    }

    // Check direct referrer if provided (Single-Level ONLY)
    let referredById: string | null = null;
    if (referralCode && referralCode.trim() !== "") {
      const referrer = await prisma.user.findUnique({
        where: { referralCode: referralCode.trim().toUpperCase() },
      });
      if (referrer) {
        referredById = referrer.id;
      }
    }

    let userReferralCode = generateReferralCode(fullName.split(" ")[0]);
    let codeExists = await prisma.user.findUnique({ where: { referralCode: userReferralCode } });
    while (codeExists) {
      userReferralCode = generateReferralCode(fullName.split(" ")[0]);
      codeExists = await prisma.user.findUnique({ where: { referralCode: userReferralCode } });
    }

    const hashedPassword = await hashPassword(password);

    // Create user and provision baseline ledger accounts in a transaction
    const newUser = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          fullName: fullName.trim(),
          email: cleanEmail,
          passwordHash: hashedPassword,
          referralCode: userReferralCode,
          referredById: referredById,
          role: "USER",
          kycStatus: "NOT_SUBMITTED",
          isEmailVerified: true, // Auto-verified for local dev testing
        },
      });

      // Provision double-entry ledger accounts for user
      await tx.ledgerAccount.createMany({
        data: [
          { userId: createdUser.id, accountType: "USER_AVAILABLE", currency: "USDT" },
          { userId: createdUser.id, accountType: "USER_LOCKED_ESCROW", currency: "USDT" },
          { userId: createdUser.id, accountType: "USER_PENDING_WITHDRAWAL", currency: "USDT" },
          { userId: createdUser.id, accountType: "AFFILIATE_PAYABLE", currency: "USDT" },
        ],
      });

      await tx.crmEmailPreference.create({
        data: {
          userId: createdUser.id,
          marketingOptIn: true,
        },
      });

      await tx.activityLog.create({
        data: {
          userId: createdUser.id,
          action: "ACCOUNT_REGISTERED",
          details: `Account registered. Referral Code: ${userReferralCode}`,
        },
      });

      return createdUser;
    });

    // Dispatch welcome email (non-blocking so signup succeeds even if mail server is slow)
    sendTransactionalEmail({
      to: newUser.email,
      subject: "Welcome to XRV Network — Your Account is Ready",
      html: renderWelcomeEmailHtml({
        fullName: newUser.fullName,
        referralCode: newUser.referralCode,
      }),
    }).catch((err) => console.warn("Welcome email notice:", err));

    const token = createToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.fullName,
      referralCode: newUser.referralCode,
    });

    const refreshToken = createRefreshToken({ id: newUser.id });
    const secureCookie = shouldUseSecureCookies(req);

    const response = NextResponse.json({
      success: true,
      message: "Registration successful!",
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        referralCode: newUser.referralCode,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      maxAge: 15 * 60, // 15 mins
      path: "/",
    });

    response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Register error:", error);
    const code = error?.code || "";
    const msg = String(error?.message || "");
    if (code === "P2002") {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }
    if (
      code === "P1001" ||
      code === "P1003" ||
      code === "P2021" ||
      msg.includes("Unable to open the database") ||
      msg.includes("Environment variable not found: DATABASE_URL") ||
      msg.includes("does not exist")
    ) {
      return NextResponse.json(
        {
          error:
            "Server database is not connected yet. Add a PostgreSQL DATABASE_URL (Neon / Supabase / Netlify DB) in your hosting environment variables and redeploy.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "An unexpected error occurred during registration." },
      { status: 500 }
    );
  }
}
