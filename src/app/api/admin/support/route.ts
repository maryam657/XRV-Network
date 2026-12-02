import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function GET(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_SUPPORT");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status;
    }

    const tickets = await prisma.supportTicket.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        user: { select: { fullName: true, email: true } },
      },
    });

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Admin Support GET error:", error);
    return NextResponse.json({ error: "Failed to fetch support tickets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_SUPPORT");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { ticketId, status, priority, adminResponse, reason } = await req.json();

    if (!ticketId) {
      return NextResponse.json({ error: "Ticket ID is required" }, { status: 400 });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (adminResponse) updateData.adminResponse = adminResponse;

    const updated = await prisma.supportTicket.update({
      where: { id: ticketId },
      data: updateData,
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "SUPPORT_TICKET_UPDATED",
      targetResource: "SUPPORT_TICKET",
      targetId: ticketId,
      reason: reason || "Support ticket resolution update",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({ success: true, ticket: updated });
  } catch (error) {
    console.error("Admin Support POST error:", error);
    return NextResponse.json({ error: "Failed to update support ticket" }, { status: 500 });
  }
}
