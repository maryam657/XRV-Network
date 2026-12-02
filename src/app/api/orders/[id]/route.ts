import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

    // Comprehensive payment account details for the Buyer to send payment to
    const paymentInstructions = {
      bankTransfer: {
        bankName: "Meezan Bank Limited (XRV Escrow)",
        accountTitle: "XRV Network Liquidity Settlement Desk",
        accountNumber: "PK36MEZN0001090012345678",
        branchName: "Blue Area Executive Branch, Islamabad",
        referenceCode: order.orderNumber,
      },
      easypaisa: {
        accountTitle: "XRV Settlement Desk",
        accountNumber: "0345-9876543",
        referenceCode: order.orderNumber,
      },
      jazzcash: {
        accountTitle: "XRV Settlement Desk",
        accountNumber: "0300-1234567",
        referenceCode: order.orderNumber,
      },
      card: {
        processorName: "XRV 3D-Secure Card Gateway (Mock)",
        merchantTitle: "XRV Technologies Liquidity Desk",
        merchantId: "XRV-CARD-MOCK-99201",
        supportedCards: "Visa, Mastercard, PayPak, UnionPay",
        referenceCode: order.orderNumber,
      },
    };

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
