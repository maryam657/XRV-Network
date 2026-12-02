import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/rbac";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdminPermission("CRM_VIEW_PII");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const userId = params.id;

  try {
    const body = await req.json();
    const { reason = "Administrative review of compliance & identity records" } = body;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        country: true,
        kycDocumentUrl: true,
        kycSelfieUrl: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Immutable Audit Log
    const ipAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    await prisma.adminAuditLog.create({
      data: {
        adminId: auth.admin.id,
        action: "REVEAL_USER_PII",
        targetResource: "USER",
        targetId: userId,
        reason: `PII Unmasked: ${reason}`,
        ipAddress,
        beforeState: JSON.stringify({ masked: true }),
        afterState: JSON.stringify({ unmaskedFields: ["email", "phone", "kycDocuments"] }),
      },
    });

    return NextResponse.json({
      success: true,
      pii: {
        email: user.email,
        phone: user.phone || "Not provided",
        country: user.country,
        kycDocumentUrl: user.kycDocumentUrl,
        kycSelfieUrl: user.kycSelfieUrl,
      },
    });
  } catch (err: any) {
    console.error("Reveal PII Error:", err);
    return NextResponse.json({ error: "Failed to reveal PII" }, { status: 500 });
  }
}
