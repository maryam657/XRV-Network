import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = params;
    await prisma.payoutAccount.deleteMany({
      where: { id, userId: user.id },
    });

    return NextResponse.json({ success: true, message: "Payout account removed" });
  } catch (error) {
    console.error("Payout accounts DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete payout account" }, { status: 500 });
  }
}
