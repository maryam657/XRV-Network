import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all");

    let tickets;
    if (user.role === "ADMIN" && all === "true") {
      tickets = await prisma.supportTicket.findMany({
        orderBy: { createdAt: "desc" },
        include: { user: { select: { fullName: true, email: true } } },
      });
    } else {
      tickets = await prisma.supportTicket.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Support GET error:", error);
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const { name, email, subject, message, priority } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const ticketNumber = `XRV-TK-${Math.floor(1000 + Math.random() * 9000)}`;

    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber,
        userId: user?.id || null,
        name,
        email,
        subject,
        message,
        priority: priority || "MEDIUM",
        status: "OPEN",
      },
    });

    return NextResponse.json({ success: true, ticket });
  } catch (error) {
    console.error("Support POST error:", error);
    return NextResponse.json({ error: "Failed to create support ticket" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminResponse } = body;

    if (!ticketId) {
      return NextResponse.json({ error: "Ticket ID is required" }, { status: 400 });
    }

    const updated = await prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        ...(status ? { status } : {}),
        ...(adminResponse ? { adminResponse } : {}),
      },
    });

    return NextResponse.json({ success: true, ticket: updated });
  } catch (error) {
    console.error("Support PATCH error:", error);
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
  }
}
