import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const accounts = await prisma.payoutAccount.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ accounts });
  } catch (error) {
    console.error("Payout accounts GET error:", error);
    return NextResponse.json({ error: "Failed to fetch payout accounts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { channel, accountTitle, accountNumber, bankName } = body;

    if (!channel || !accountTitle || !accountNumber) {
      return NextResponse.json({ error: "All required payout fields must be provided." }, { status: 400 });
    }

    const created = await prisma.payoutAccount.create({
      data: {
        userId: user.id,
        channel,
        accountTitle,
        accountNumber,
        bankName: bankName || channel,
      },
    });

    return NextResponse.json({ success: true, account: created });
  } catch (error) {
    console.error("Payout accounts POST error:", error);
    return NextResponse.json({ error: "Failed to create payout account" }, { status: 500 });
  }
}
