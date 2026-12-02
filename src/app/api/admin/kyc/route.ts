import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("REVIEW_KYC");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "PENDING";

    const where: any = {};
    if (status !== "ALL") {
      where.kycStatus = status;
    }

    const submissions = await prisma.user.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        country: true,
        kycStatus: true,
        kycDocumentUrl: true,
        kycSelfieUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("KYC submissions error:", error);
    return NextResponse.json({ error: "Failed to fetch KYC submissions" }, { status: 500 });
  }
}
