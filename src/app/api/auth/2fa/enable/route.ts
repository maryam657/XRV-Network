import { NextResponse } from "next/server";
import { getCurrentUser, verifyTotpToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ error: "Verification code is required" }, { status: 400 });
    }

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { totpSecret: true },
    });

    if (!fullUser?.totpSecret) {
      return NextResponse.json({ error: "2FA setup has not been initiated" }, { status: 400 });
    }

    const isValid = verifyTotpToken(token, fullUser.totpSecret);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid authenticator code. Please check your app time synchronization." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isTotpEnabled: true },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "2FA_ENABLED",
        details: "Two-factor authentication successfully enabled on account.",
      },
    });

    return NextResponse.json({ success: true, message: "Two-factor authentication enabled successfully!" });
  } catch (error) {
    console.error("2FA enable error:", error);
    return NextResponse.json({ error: "Failed to enable 2FA" }, { status: 500 });
  }
}
