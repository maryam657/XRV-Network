import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function GET() {
  try {
    const authCheck = await requireAdminPermission("PROPOSE_ADJUSTMENT");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const adjustments = await prisma.ledgerAdjustment.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        targetUser: { select: { fullName: true, email: true } },
        makerAdmin: { select: { fullName: true, email: true } },
        checkerAdmin: { select: { fullName: true, email: true } },
      },
    });

    const serialized = adjustments.map((a) => ({
      ...a,
      amountMinor: a.amountMinor.toString(),
      amountUsdt: Number(a.amountMinor) / 1000000,
    }));

    return NextResponse.json({ adjustments: serialized });
  } catch (error) {
    console.error("Adjustments GET error:", error);
    return NextResponse.json({ error: "Failed to fetch ledger adjustments" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authCheck = await requireAdminPermission("PROPOSE_ADJUSTMENT");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const body = await req.json();
    const { targetUserId, amountUsdt, direction, reason } = body;

    if (!targetUserId || !amountUsdt || !direction || !reason) {
      return NextResponse.json(
        { error: "Target user ID, amount in USDT, direction (CREDIT/DEBIT), and reason are required" },
        { status: 400 }
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: {
        ledgerAccounts: { where: { accountType: "USER_AVAILABLE", currency: "USDT" } },
      },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "Target user not found" }, { status: 404 });
    }

    const userAccount = targetUser.ledgerAccounts[0];
    if (!userAccount) {
      return NextResponse.json({ error: "Target user available ledger account not initialized" }, { status: 400 });
    }

    const amountMinor = BigInt(Math.round(parseFloat(amountUsdt) * 1000000));
    const idempotencyKey = `adj_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const adjustment = await prisma.ledgerAdjustment.create({
      data: {
        targetUserId,
        targetAccountId: userAccount.id,
        amountMinor,
        direction,
        reason,
        makerAdminId: authCheck.admin.id,
        idempotencyKey,
      },
      include: { targetUser: { select: { fullName: true, email: true } } },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "LEDGER_ADJUSTMENT_PROPOSED",
      targetResource: "LEDGER_ADJUSTMENT",
      targetId: adjustment.id,
      reason: `Proposed ${direction} of ${amountUsdt} USDT. Justification: ${reason}`,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({
      success: true,
      message: "Ledger adjustment proposed successfully. Awaiting Maker-Checker approval by a second administrator.",
      adjustment: {
        ...adjustment,
        amountMinor: adjustment.amountMinor.toString(),
      },
    });
  } catch (error) {
    console.error("Adjustment proposal error:", error);
    return NextResponse.json({ error: "Failed to propose adjustment" }, { status: 500 });
  }
}
