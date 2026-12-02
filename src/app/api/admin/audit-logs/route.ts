import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("VIEW_AUDIT_LOGS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const targetResource = searchParams.get("resource");
    const exportCsv = searchParams.get("export") === "csv";

    const where: any = {};
    if (action && action !== "ALL") where.action = action;
    if (targetResource && targetResource !== "ALL") where.targetResource = targetResource;

    const logs = await prisma.adminAuditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: exportCsv ? 1000 : 100,
      include: {
        admin: { select: { fullName: true, email: true, role: true } },
      },
    });

    if (exportCsv) {
      let csv = "ID,Timestamp,Admin Email,Admin Role,Action,Target Resource,Target ID,Reason,IP Address\n";
      for (const log of logs) {
        csv += `"${log.id}","${log.createdAt.toISOString()}","${log.admin?.email}","${log.admin?.role}","${log.action}","${log.targetResource}","${log.targetId}","${log.reason.replace(/"/g, '""')}","${log.ipAddress}"\n`;
      }
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="admin_audit_logs.csv"',
        },
      });
    }

    return NextResponse.json({ logs });
  } catch (error) {
    console.error("Audit logs GET error:", error);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}
