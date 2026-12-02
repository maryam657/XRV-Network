import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { ROLE_PERMISSIONS } from "@/lib/rbac";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();

    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const permissions = ROLE_PERMISSIONS[admin.role] || [];

    return NextResponse.json({
      admin: {
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
        sessionId: admin.sessionId,
        permissions,
      },
    });
  } catch (error) {
    console.error("Admin /me error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
