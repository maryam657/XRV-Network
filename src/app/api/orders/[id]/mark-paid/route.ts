import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEmailProvider } from "@/lib/email-provider";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await prisma.tradeOrder.findUnique({
      where: { id: params.id },
      include: { user: { select: { fullName: true, email: true, phone: true } } },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.userId !== user.id && user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (order.status !== "AWAITING_PAYMENT") {
      return NextResponse.json({ error: `Cannot mark paid from current status: ${order.status}` }, { status: 400 });
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // Allow fallback if body was empty
      body = {};
    }

    const {
      senderAccountNumber,
      senderCashNumber,
      senderCardNumber,
      senderCardHolder,
      notificationPhone,
      notificationEmail,
      transferReference,
    } = body;

    // 1. Mandatory validation for user contact details (Mobile & Gmail are MUST-ENTER)
    const cleanPhone = (notificationPhone || "").trim();
    const cleanEmail = (notificationEmail || "").trim();

    if (!cleanPhone || cleanPhone.length < 8) {
      return NextResponse.json(
        { error: "User mobile number is required to receive payment SMS alert." },
        { status: 422 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { error: "A valid Gmail / email address is required to receive official transaction receipts." },
        { status: 422 }
      );
    }

    // 2. Channel-specific transfer source mandatory validation
    const channel = order.paymentChannel;
    let cleanAccount = (senderAccountNumber || "").trim();
    let cleanCash = (senderCashNumber || "").trim();
    let cleanCard = (senderCardNumber || "").trim().replace(/\s+/g, "");
    const cleanHolder = (senderCardHolder || "").trim();

    if (channel === "BANK_TRANSFER") {
      if (!cleanAccount || cleanAccount.length < 6) {
        return NextResponse.json(
          { error: "Bank account number or IBAN is required for Bank Transfer payment verification." },
          { status: 422 }
        );
      }
    } else if (channel === "EASYPAISA" || channel === "JAZZCASH") {
      if (!cleanCash || cleanCash.length < 10) {
        return NextResponse.json(
          { error: `${channel === "EASYPAISA" ? "EasyPaisa" : "JazzCash"} mobile cash number (e.g. 03XXXXXXXXX) is required.` },
          { status: 422 }
        );
      }
    } else if (channel === "DEBIT_CREDIT_CARD") {
      if (!cleanCard || cleanCard.length < 12) {
        return NextResponse.json(
          { error: "Debit / Credit card number is required for card payment simulation." },
          { status: 422 }
        );
      }
    } else {
      // If none of the above, at least one identifier must be provided
      if (!cleanAccount && !cleanCash && !cleanCard) {
        return NextResponse.json(
          { error: "Please enter your payment transfer account number, cash number, or card number." },
          { status: 422 }
        );
      }
    }

    // Mask card number for PCI/data privacy compliance if provided
    let maskedCard = cleanCard;
    if (cleanCard) {
      const last4 = cleanCard.slice(-4);
      maskedCard = `•••• •••• •••• ${last4}`;
    }

    const now = new Date();

    // 3. Update database record
    const updated = await prisma.tradeOrder.update({
      where: { id: order.id },
      data: {
        status: "PAYMENT_MARKED",
        paidAt: now,
        senderAccountNumber: cleanAccount || null,
        senderCashNumber: cleanCash || null,
        senderCardNumber: maskedCard || null,
        senderCardHolder: cleanHolder || null,
        notificationPhone: cleanPhone,
        notificationEmail: cleanEmail,
        transferReference: (transferReference || "").trim() || null,
        notificationSentAt: now,
      },
    });

    // 4. Send Gmail / Email Notification Receipt
    const emailProvider = getEmailProvider();
    const usdtAmount = (Number(order.amountUsdtMinor) / 1000000).toFixed(2);
    const identifierLabel =
      channel === "BANK_TRANSFER" ? "Sender Bank Account" :
      channel === "DEBIT_CREDIT_CARD" ? "Debit/Credit Card" :
      "Sender Mobile Cash Number";
    const identifierValue =
      channel === "BANK_TRANSFER" ? cleanAccount :
      channel === "DEBIT_CREDIT_CARD" ? maskedCard :
      cleanCash;

    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #0B0E11; color: #FFFFFF; border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
        <div style="background: #181A20; padding: 24px; border-bottom: 1px solid rgba(255,255,255,0.08); text-align: center;">
          <h1 style="color: #F0B90B; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 1px;">XRV NETWORK</h1>
          <p style="color: rgba(255,255,255,0.6); margin: 6px 0 0; font-size: 13px;">Official Payment Submission Receipt</p>
        </div>
        <div style="padding: 24px;">
          <p style="font-size: 14px; margin-top: 0;">Hello <strong>${user.fullName || "Valued Trader"}</strong>,</p>
          <p style="font-size: 13px; color: rgba(255,255,255,0.8); line-height: 1.6;">
            Your payment for Buy Order <span style="font-family: monospace; color: #F0B90B; font-weight: 700;">#${order.orderNumber}</span> has been successfully marked as sent. Our settlement desk is verifying your fiat transfer.
          </p>
          <div style="background: #181A20; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 18px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <tr>
                <td style="padding: 6px 0; color: rgba(255,255,255,0.5);">Order Number:</td>
                <td style="padding: 6px 0; text-align: right; font-family: monospace; font-weight: 700; color: #FFFFFF;">${order.orderNumber}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: rgba(255,255,255,0.5);">Buying Asset:</td>
                <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #0ECB81;">${usdtAmount} USDT</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: rgba(255,255,255,0.5);">Fiat Amount Paid:</td>
                <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #FFFFFF;">${order.fiatCurrency} ${order.fiatAmount.toLocaleString()}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: rgba(255,255,255,0.5);">Payment Source:</td>
                <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #FFFFFF;">${order.paymentChannel.replace(/_/g, " ")}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: rgba(255,255,255,0.5);">${identifierLabel}:</td>
                <td style="padding: 6px 0; text-align: right; font-family: monospace; font-weight: 700; color: #F0B90B;">${identifierValue}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: rgba(255,255,255,0.5);">Notification Mobile:</td>
                <td style="padding: 6px 0; text-align: right; font-family: monospace; color: #FFFFFF;">${cleanPhone}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: rgba(255,255,255,0.5);">Notification Gmail:</td>
                <td style="padding: 6px 0; text-align: right; font-family: monospace; color: #FFFFFF;">${cleanEmail}</td>
              </tr>
            </table>
          </div>
          <p style="font-size: 12px; color: rgba(255,255,255,0.5); line-height: 1.5; margin: 0 0 16px;">
            ⚠️ Once our desk verifies receipt in the bank / payment account, your USDT will be credited automatically to your available wallet.
          </p>
          <div style="text-align: center; margin-top: 24px;">
            <a href="https://xrvnetwork.com/funds/orders/${order.id}" style="display: inline-block; background: #F0B90B; color: #000000; font-weight: 700; font-size: 13px; padding: 12px 28px; border-radius: 8px; text-decoration: none;">Track Order Status</a>
          </div>
        </div>
        <div style="background: #14171D; padding: 16px; border-top: 1px solid rgba(255,255,255,0.08); text-align: center; font-size: 11px; color: rgba(255,255,255,0.4);">
          <p style="margin: 0 0 4px;">Digital asset prices can change. No profit is promised.</p>
          <p style="margin: 0;">XRV Network • Automated Trading Notification System</p>
        </div>
      </div>
    `;

    let emailSent = false;
    let emailResultMsg = "";
    try {
      const emailRes = await emailProvider.send({
        to: cleanEmail,
        fromName: "XRV Settlement Desk",
        fromEmail: "orders@xrvnetwork.com",
        replyTo: "support@xrvnetwork.com",
        subject: `Payment Receipt: Order #${order.orderNumber} (${order.fiatCurrency} ${order.fiatAmount.toLocaleString()})`,
        html: emailHtml,
      });
      emailSent = emailRes.ok;
      emailResultMsg = emailRes.ok ? "Delivered to Gmail" : (emailRes.error || "Failed");
    } catch (e: any) {
      emailResultMsg = e?.message || "Error";
    }

    // 5. Simulated SMS Notification
    const smsMessage = `XRV Alert: Payment of ${order.fiatCurrency} ${order.fiatAmount.toLocaleString()} for Order #${order.orderNumber} (${usdtAmount} USDT) marked from ${identifierValue}. Verification in progress.`;
    console.log(`[SMS NOTIFICATION DISPATCH] To: ${cleanPhone} | Message: "${smsMessage}"`);

    return NextResponse.json({
      success: true,
      order: {
        ...updated,
        amountUsdtMinor: updated.amountUsdtMinor.toString(),
        feeMinor: updated.feeMinor.toString(),
        amountUsdt: Number(updated.amountUsdtMinor) / 1000000,
        feeUsdt: Number(updated.feeMinor) / 1000000,
      },
      notifications: {
        mobile: {
          sent: true,
          phone: cleanPhone,
          message: smsMessage,
          timestamp: now.toISOString(),
        },
        gmail: {
          sent: emailSent,
          email: cleanEmail,
          status: emailResultMsg,
          subject: `Payment Receipt: Order #${order.orderNumber}`,
          timestamp: now.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error("Mark paid error:", error);
    return NextResponse.json({ error: "Failed to mark order as paid" }, { status: 500 });
  }
}
