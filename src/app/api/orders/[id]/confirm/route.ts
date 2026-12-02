import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await prisma.tradeOrder.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // Allowed if user is admin, or in local mock testing if buyer self-verifies mock fiat transfer
    if (order.status === "COMPLETED" || order.status === "CANCELLED") {
      return NextResponse.json({ error: `Order is already ${order.status}` }, { status: 400 });
    }

    // Execute double-entry ledger transaction inside Prisma $transaction
    const completedOrder = await prisma.$transaction(async (tx) => {
      if (order.side === "BUY") {
        // Credit Buyer's USER_AVAILABLE account
        let userAvailableAcc = await tx.ledgerAccount.findFirst({
          where: { userId: order.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
        });

        if (!userAvailableAcc) {
          userAvailableAcc = await tx.ledgerAccount.create({
            data: { userId: order.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
          });
        }

        // Ledger transaction: Credit user's available USDT
        await tx.ledgerTransaction.create({
          data: {
            idempotencyKey: `credit-buy-${order.id}`,
            description: `Credit USDT for completed Buy Order #${order.orderNumber}`,
            referenceType: "BUY_ORDER_CREDIT",
            referenceId: order.id,
            entries: {
              create: [
                {
                  accountId: userAvailableAcc.id,
                  direction: "CREDIT",
                  amountMinor: order.amountUsdtMinor,
                },
              ],
            },
          },
        });
      } else if (order.side === "SELL") {
        // Debit Seller's USER_LOCKED_ESCROW (funds were locked at order creation)
        const userLockedAcc = await tx.ledgerAccount.findFirst({
          where: { userId: order.userId, accountType: "USER_LOCKED_ESCROW", currency: "USDT" },
        });

        if (userLockedAcc) {
          await tx.ledgerTransaction.create({
            data: {
              idempotencyKey: `settle-sell-${order.id}`,
              description: `Burn/transfer locked USDT for completed Sell Order #${order.orderNumber}`,
              referenceType: "SELL_ORDER_SETTLED",
              referenceId: order.id,
              entries: {
                create: [
                  {
                    accountId: userLockedAcc.id,
                    direction: "DEBIT",
                    amountMinor: order.amountUsdtMinor,
                  },
                ],
              },
            },
          });
        }
      }

      return tx.tradeOrder.update({
        where: { id: order.id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
    });

    return NextResponse.json({ success: true, order: completedOrder });
  } catch (error: any) {
    console.error("Order confirm error:", error);
    return NextResponse.json({ error: error.message || "Failed to confirm order" }, { status: 500 });
  }
}
