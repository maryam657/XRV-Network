import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const { propertyId, name, email, phone, message } = body;

    if (!propertyId || !name || !email || !message) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    const inquiry = await prisma.propertyInquiry.create({
      data: {
        propertyId,
        userId: user?.id || null,
        name,
        email,
        phone: phone || "Not provided",
        message,
        status: "NEW",
      },
    });

    return NextResponse.json({ success: true, inquiry });
  } catch (error) {
    console.error("Inquiry POST error:", error);
    return NextResponse.json({ error: "Failed to submit inquiry." }, { status: 500 });
  }
}
