import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("RESET_2FA");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { reason } = await req.json();
    if (!reason) {
      return NextResponse.json(
        { error: "Administrative reason is required to reset user 2FA" },
        { status: 400 }
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: params.id },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await prisma.user.update({
      where: { id: params.id },
      data: {
        totpSecret: null,
        isTotpEnabled: false,
      },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "2FA_FORCE_RESET",
      targetResource: "USER",
      targetId: params.id,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { isTotpEnabled: targetUser.isTotpEnabled },
      afterState: { isTotpEnabled: false },
    });

    return NextResponse.json({
      success: true,
      message: "User 2FA has been reset successfully.",
    });
  } catch (error) {
    console.error("Reset 2FA error:", error);
    return NextResponse.json({ error: "Failed to reset 2FA" }, { status: 500 });
  }
}
