import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOfficialBankConfig, formatOrderPaymentInstructions } from "@/lib/bank-config";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await prisma.tradeOrder.findUnique({
      where: { id: params.id },
      include: {
        merchant: true,
        payoutAccount: true,
      },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.userId !== user.id && user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Load live official bank / Easypaisa / JazzCash / card details configured in Admin Panel
    const bankConfig = await getOfficialBankConfig();
    const paymentInstructions = formatOrderPaymentInstructions(bankConfig, order.orderNumber);

    return NextResponse.json({
      order: {
        ...order,
        side: order.side,
        type: order.side, // Backwards-compatible
        amountUsdt: Number(order.amountUsdtMinor) / 1000000,
        feeUsdt: Number(order.feeMinor) / 1000000,
        amountUsdtMinor: order.amountUsdtMinor.toString(),
        feeMinor: order.feeMinor.toString(),
        payoutAccount: order.payoutAccount,
      },
      paymentInstructions,
    });
  } catch (error) {
    console.error("Order detail error:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
