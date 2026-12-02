import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_ORDERS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { action, reason } = await req.json();

    if (!["CONFIRM_PAYMENT", "CANCEL_ORDER", "MARK_DISPUTED"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (!reason || !reason.trim()) {
      return NextResponse.json(
        { error: "Administrative reason is strictly required for order moderation" },
        { status: 400 }
      );
    }

    const order = await prisma.tradeOrder.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      if (action === "CONFIRM_PAYMENT") {
        if (order.side === "BUY") {
          // BUY order: user sent fiat, admin confirms payment -> credit user available USDT
          let userAvailable = await tx.ledgerAccount.findFirst({
            where: { userId: order.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
          });

          if (!userAvailable) {
            userAvailable = await tx.ledgerAccount.create({
              data: { userId: order.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
            });
          }

          let platformAccount = await tx.ledgerAccount.findFirst({
            where: { accountType: "PLATFORM_FEES", currency: "USDT" },
          });

          if (!platformAccount) {
            platformAccount = await tx.ledgerAccount.create({
              data: { accountType: "PLATFORM_FEES", currency: "USDT" },
            });
          }

          const ledgerTx = await tx.ledgerTransaction.create({
            data: {
              idempotencyKey: `buy_confirm_${order.id}_${Date.now()}`,
              description: `P2P Buy Order Confirmed: #${order.orderNumber}`,
              referenceType: "P2P_BUY",
              referenceId: order.id,
            },
          });

          await tx.ledgerEntry.create({
            data: {
              transactionId: ledgerTx.id,
              accountId: userAvailable.id,
              direction: "CREDIT",
              amountMinor: order.amountUsdtMinor,
            },
          });

          await tx.ledgerEntry.create({
            data: {
              transactionId: ledgerTx.id,
              accountId: platformAccount.id,
              direction: "DEBIT",
              amountMinor: order.amountUsdtMinor,
            },
          });
        }

        await tx.tradeOrder.update({
          where: { id: order.id },
          data: { status: "COMPLETED", completedAt: new Date() },
        });
      } else if (action === "CANCEL_ORDER") {
        // If SELL order, unlock escrow funds back to available
        if (order.side === "SELL") {
          let userLocked = await tx.ledgerAccount.findFirst({
            where: { userId: order.userId, accountType: "USER_LOCKED_ESCROW", currency: "USDT" },
          });

          let userAvailable = await tx.ledgerAccount.findFirst({
            where: { userId: order.userId, accountType: "USER_AVAILABLE", currency: "USDT" },
          });

          if (userLocked && userAvailable) {
            const ledgerTx = await tx.ledgerTransaction.create({
              data: {
                idempotencyKey: `sell_unlock_${order.id}_${Date.now()}`,
                description: `P2P Sell Order Cancelled & Unlocked: #${order.orderNumber}`,
                referenceType: "P2P_SELL_UNLOCK",
                referenceId: order.id,
              },
            });

            await tx.ledgerEntry.create({
              data: {
                transactionId: ledgerTx.id,
                accountId: userLocked.id,
                direction: "DEBIT",
                amountMinor: order.amountUsdtMinor,
              },
            });

            await tx.ledgerEntry.create({
              data: {
                transactionId: ledgerTx.id,
                accountId: userAvailable.id,
                direction: "CREDIT",
                amountMinor: order.amountUsdtMinor,
              },
            });
          }
        }

        await tx.tradeOrder.update({
          where: { id: order.id },
          data: { status: "CANCELLED", cancelledAt: new Date(), cancelReason: reason },
        });
      } else if (action === "MARK_DISPUTED") {
        await tx.tradeOrder.update({
          where: { id: order.id },
          data: { status: "DISPUTED" },
        });
      }
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: `ORDER_${action}`,
      targetResource: "TRADE_ORDER",
      targetId: order.id,
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { status: order.status },
      afterState: { status: action === "CONFIRM_PAYMENT" ? "COMPLETED" : action === "CANCEL_ORDER" ? "CANCELLED" : "DISPUTED" },
    });

    return NextResponse.json({
      success: true,
      message: `Order #${order.orderNumber} updated to ${action} successfully.`,
    });
  } catch (error) {
    console.error("Order action error:", error);
    return NextResponse.json({ error: "Failed to perform order action" }, { status: 500 });
  }
}
