import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  sendTransactionalEmail,
  getEmailConfigStatus,
} from "@/lib/email-provider";

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const fullName = String(body?.fullName || "Prospective User").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const errorMessage = String(body?.errorMessage || "Unable to complete registration").trim();
    const userNotes = String(body?.notes || "").trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address so support can reply to you." },
        { status: 400 }
      );
    }

    const emailConfig = getEmailConfigStatus();
    const supportEmail =
      (process.env.ADMIN_DEFAULT_EMAIL || "").trim() ||
      emailConfig.replyTo ||
      "support@xrvnetwork.com";

    const ticketNumber = `XRV-REG-${Math.floor(100000 + Math.random() * 900000)}`;

    // 1. Save a SupportTicket in DB so it appears in Admin Panel -> Support Desk (non-blocking if DB is down)
    try {
      await prisma.supportTicket.create({
        data: {
          ticketNumber,
          name: fullName,
          email,
          subject: "Account Registration Failed — Help Request",
          message: `Error encountered during signup: ${errorMessage}${
            userNotes ? `\n\nUser note: ${userNotes}` : ""
          }`,
          priority: "HIGH",
          status: "OPEN",
        },
      });
    } catch (dbErr) {
      console.warn("[register-help] Could not persist SupportTicket:", dbErr);
    }

    // 2. Email Support/Admin with full error details
    const adminMailResult = await sendTransactionalEmail({
      to: supportEmail,
      subject: `[Signup Help ${ticketNumber}] ${fullName} could not create account`,
      html: `<div style="font-family:Arial,sans-serif;padding:24px;background:#0b0e11;color:#e2e8f0;border-radius:12px;">
        <h2 style="color:#f87171;margin-top:0;">Registration Error Reported (${escapeHtml(ticketNumber)})</h2>
        <p><strong>Name:</strong> ${escapeHtml(fullName)}</p>
        <p><strong>User Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Error Shown:</strong> ${escapeHtml(errorMessage)}</p>
        ${userNotes ? `<p><strong>User Note:</strong> ${escapeHtml(userNotes)}</p>` : ""}
        <p style="font-size:12px;color:#94a3b8;margin-top:16px;">Reply directly to ${escapeHtml(email)} or manage in Admin Panel → Support Desk.</p>
      </div>`,
    });

    // 3. Send confirmation email back to the user
    const userMailResult = await sendTransactionalEmail({
      to: email,
      subject: `We Received Your XRV Network Signup Help Request (${ticketNumber})`,
      html: `<div style="font-family:Arial,sans-serif;padding:24px;background:#0b0e11;color:#e2e8f0;border-radius:12px;">
        <h2 style="color:#fbbf24;margin-top:0;">XRV Network Support</h2>
        <p>Hi <strong>${escapeHtml(fullName)}</strong>,</p>
        <p>We received your report that your account registration ran into an error:</p>
        <p style="background:#181a20;border:1px solid #2b313a;padding:12px;border-radius:8px;color:#fca5a5;">
          ${escapeHtml(errorMessage)}
        </p>
        <p>Reference Ticket: <strong style="color:#fbbf24;">${escapeHtml(ticketNumber)}</strong></p>
        <p>Our 24/7 support team will help you get your account set up shortly. You can also reply directly to <a href="mailto:${escapeHtml(supportEmail)}" style="color:#38bdf8;">${escapeHtml(supportEmail)}</a>.</p>
      </div>`,
    });

    return NextResponse.json({
      success: true,
      ticketNumber,
      supportEmail,
      adminNotified: adminMailResult.ok,
      userNotified: userMailResult.ok,
      message: `Help email sent (Ref: ${ticketNumber})! Our support team has been notified and a confirmation was sent to ${email}.`,
    });
  } catch (error) {
    console.error("Register help email error:", error);
    return NextResponse.json(
      { error: "Could not send help email automatically. Please email support@xrvnetwork.com directly." },
      { status: 500 }
    );
  }
}
