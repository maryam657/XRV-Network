import { NextResponse } from "next/server";
import { getCurrentUser, generateTotpSecret, generateQrCode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otpauthUrl, base32 } = generateTotpSecret(user.email);
    const qrCodeDataUrl = await generateQrCode(otpauthUrl || "");

    // Save secret temporarily until confirmed
    await prisma.user.update({
      where: { id: user.id },
      data: { totpSecret: base32 },
    });

    return NextResponse.json({
      secret: base32,
      qrCode: qrCodeDataUrl,
    });
  } catch (error) {
    console.error("2FA generate error:", error);
    return NextResponse.json({ error: "Failed to generate 2FA secret" }, { status: 500 });
  }
}
