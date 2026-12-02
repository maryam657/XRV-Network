import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthenticatedAdmin, revokeAdminSession } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

const ADMIN_TOKEN_COOKIE = "xrv_admin_token";

export async function POST(req: Request) {
  try {
    const admin = await getAuthenticatedAdmin();

    if (admin) {
      await revokeAdminSession(admin.sessionId);
      await logAdminAction({
        adminId: admin.id,
        action: "ADMIN_LOGOUT",
        targetResource: "ADMIN_SESSION",
        targetId: admin.sessionId,
        reason: "Admin session manually terminated",
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      });
    }

    cookies().set({
      name: ADMIN_TOKEN_COOKIE,
      value: "",
      httpOnly: true,
      expires: new Date(0),
      path: "/",
    });

    return NextResponse.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ error: "Logout failed" }, { status: 500 });
  }
}
