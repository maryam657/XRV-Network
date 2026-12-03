import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { isDemoAuthEnabled } from "@/lib/auth";
import {
  sendTransactionalEmail,
  renderPasswordResetEmailHtml,
  getEmailConfigStatus,
} from "@/lib/email-provider";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawEmail = String(body?.email || "").trim().toLowerCase();

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: rawEmail },
      select: { id: true, email: true, fullName: true },
    });

    // Always return generic success so attackers cannot enumerate registered emails
    const genericMessage =
      "If an account exists for that email, we have sent password reset instructions. Please check your inbox and spam folder.";

    if (!user) {
      return NextResponse.json({ success: true, message: genericMessage });
    }

    // Generate cryptographically secure 32-byte token; store only SHA-256 hash
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Invalidate older unused tokens for this user
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    });

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        email: user.email,
        tokenHash,
        expiresAt,
      },
    });

    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

    await sendTransactionalEmail({
      to: user.email,
      subject: "Reset Your XRV Network Password",
      html: renderPasswordResetEmailHtml({
        fullName: user.fullName,
        resetUrl,
      }),
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "PASSWORD_RESET_REQUESTED",
        details: "Password reset link issued.",
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      },
    });

    const emailCfg = getEmailConfigStatus();
    // Only expose local preview link in localhost mock mode (never on live internet!)
    const devPreviewUrl =
      !emailCfg.isLive && isDemoAuthEnabled() ? resetUrl : undefined;

    return NextResponse.json({
      success: true,
      message: genericMessage,
      devPreviewUrl,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset right now. Please try again." },
      { status: 500 }
    );
  }
}
