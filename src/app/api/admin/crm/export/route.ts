import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission, maskEmail } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_EXPORT");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "traders"; // traders, visitors, users
  const canViewPii = hasPermission(auth.admin.role, "CRM_VIEW_PII");

  try {
    let csvContent = "";

    if (type === "traders") {
      const orders = await prisma.tradeOrder.findMany();
      const userIds = Array.from(new Set(orders.map((o) => o.userId)));
      const users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, fullName: true, email: true, country: true, kycStatus: true, createdAt: true },
      });

      csvContent = "User ID,Name,Email,Country,KYC Status,Total Orders,Total Volume (USDT),Created At\n";
      for (const u of users) {
        const userOrders = orders.filter((o) => o.userId === u.id);
        const totalVol = userOrders.reduce((acc, o) => acc + Number(o.amountUsdtMinor) / 1_000_000, 0);
        const email = canViewPii ? u.email : maskEmail(u.email);
        csvContent += `"${u.id}","${u.fullName}","${email}","${u.country || "Global"}","${u.kycStatus}",${userOrders.length},${totalVol.toFixed(2)},"${u.createdAt.toISOString()}"\n`;
      }
    } else if (type === "visitors") {
      const visitors = await prisma.crmVisitor.findMany({
        orderBy: { lastSeenAt: "desc" },
        take: 200,
      });
      csvContent = "Visitor ID,User ID,Country,Device,Browser,OS,Landing Page,Referrer,First Seen,Last Seen\n";
      for (const v of visitors) {
        csvContent += `"${v.id}","${v.userId || "Anonymous"}","${v.country}","${v.deviceType}","${v.browser || "N/A"}","${v.os || "N/A"}","${v.landingPage || "/"}","${v.referrer || "Direct"}","${v.firstSeenAt.toISOString()}","${v.lastSeenAt.toISOString()}"\n`;
      }
    }

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="xrv-crm-${type}-${Date.now()}.csv"`,
      },
    });
  } catch (err: any) {
    console.error("Export CSV Error:", err);
    return NextResponse.json({ error: "Failed to export CSV" }, { status: 500 });
  }
}
