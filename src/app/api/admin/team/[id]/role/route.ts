import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";
import { isAdminRole } from "@/lib/rbac";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_ADMINS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { role, reason } = await req.json();

    if (!role || !reason) {
      return NextResponse.json({ error: "Role and justification reason are required" }, { status: 400 });
    }

    const existingAdmin = await prisma.user.findUnique({ where: { id: params.id } });
    if (!existingAdmin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    const updated = await prisma.user.update({
      where: { id: params.id },
      data: { role },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "ADMIN_ROLE_CHANGED",
      targetResource: "ADMIN_TEAM",
      targetId: params.id,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { role: existingAdmin.role },
      afterState: { role: updated.role },
    });

    return NextResponse.json({ success: true, message: `Admin role updated to ${role}` });
  } catch (error) {
    console.error("Admin role PATCH error:", error);
    return NextResponse.json({ error: "Failed to update admin role" }, { status: 500 });
  }
}
