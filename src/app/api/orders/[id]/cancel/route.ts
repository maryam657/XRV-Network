import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await prisma.tradeOrder.findUnique({
      where: { id: params.id },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (order.status === "COMPLETED" || order.status === "CANCELLED") {
      return NextResponse.json({ error: `Order cannot be cancelled from state ${order.status}` }, { status: 400 });
    }

    const cancelledOrder = await prisma.$transaction(async (tx) => {
      // If SELL order was cancelled, unlock funds: DEBIT USER_LOCKED_ESCROW, CREDIT USER_AVAILABLE
      if (order.side === "SELL" && order.status === "USDT_LOCKED") {
        const availableAcc = await tx.ledgerAccount.findFirst({
          where: { userId: order.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
        });

        const lockedAcc = await tx.ledgerAccount.findFirst({
          where: { userId: order.userId, accountType: "USER_LOCKED_ESCROW", currency: "USDT" },
        });

        if (availableAcc && lockedAcc) {
          await tx.ledgerTransaction.create({
            data: {
              idempotencyKey: `unlock-cancel-${order.id}`,
              description: `Unlock USDT from cancelled Sell Order #${order.orderNumber}`,
              referenceType: "SELL_ORDER_UNLOCK",
              referenceId: order.id,
              entries: {
                create: [
                  { accountId: lockedAcc.id, direction: "DEBIT", amountMinor: order.amountUsdtMinor },
                  { accountId: availableAcc.id, direction: "CREDIT", amountMinor: order.amountUsdtMinor },
                ],
              },
            },
          });
        }
      }

      return tx.tradeOrder.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancelReason: "User cancelled order",
        },
      });
    });

    return NextResponse.json({ success: true, order: cancelledOrder });
  } catch (error: any) {
    console.error("Order cancel error:", error);
    return NextResponse.json({ error: error.message || "Failed to cancel order" }, { status: 500 });
  }
}
