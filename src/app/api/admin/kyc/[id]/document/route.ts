import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("REVIEW_KYC");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const docType = searchParams.get("type") || "ID_DOCUMENT";

    const user = await prisma.user.findUnique({
      where: { id: params.id },
      select: { id: true, kycDocumentUrl: true, kycSelfieUrl: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Log document access for compliance auditing
    await prisma.kycDocumentAccessLog.create({
      data: {
        adminId: authCheck.admin.id,
        targetUserId: user.id,
        documentType: docType,
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      },
    });

    const targetUrl = docType === "SELFIE" ? user.kycSelfieUrl : user.kycDocumentUrl;

    return NextResponse.json({ url: targetUrl });
  } catch (error) {
    console.error("KYC document access error:", error);
    return NextResponse.json({ error: "Failed to access KYC document" }, { status: 500 });
  }
}
