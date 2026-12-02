import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("REVIEW_KYC");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { status, reason } = await req.json();

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status. Must be APPROVED or REJECTED" }, { status: 400 });
    }

    if (!reason || !reason.trim()) {
      return NextResponse.json({ error: "A justification reason is required for KYC compliance" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: params.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updated = await prisma.user.update({
      where: { id: params.id },
      data: { kycStatus: status },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: status === "APPROVED" ? "KYC_APPROVED" : "KYC_REJECTED",
      targetResource: "USER_KYC",
      targetId: params.id,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { kycStatus: user.kycStatus },
      afterState: { kycStatus: status },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error) {
    console.error("KYC review error:", error);
    return NextResponse.json({ error: "Failed to record KYC review decision" }, { status: 500 });
  }
}
