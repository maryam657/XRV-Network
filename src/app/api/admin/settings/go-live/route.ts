import { NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/admin-auth";
import { isDemoAuthEnabled } from "@/lib/auth";
import { getEmailConfigStatus, sendTransactionalEmail } from "@/lib/email-provider";
import { getOfficialBankConfig } from "@/lib/bank-config";

export async function GET() {
  try {
    const authCheck = await requireAdminPermission("MANAGE_SETTINGS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").trim();
    const isHttpsDomain = appUrl.startsWith("https://") && !appUrl.includes("localhost");

    const jwtSecret = (process.env.JWT_SECRET || "").trim();
    const jwtStrong =
      jwtSecret.length >= 32 &&
      !jwtSecret.includes("local") &&
      !jwtSecret.includes("xrv_network_super_secret_jwt_key_2025");

    const demoLoginDisabled = !isDemoAuthEnabled();
    const emailStatus = getEmailConfigStatus();
    const bankConfig = await getOfficialBankConfig();
    const bankCustomized =
      bankConfig.bankAccountNumber !== "PK36MEZN0001090012345678" &&
      bankConfig.easypaisaNumber !== "0345-9876543";

    const checks = [
      {
        id: "domain_https",
        label: "Live HTTPS Domain Configured",
        ready: isHttpsDomain,
        detail: isHttpsDomain
          ? `Live URL active: ${appUrl}`
          : `Currently set to ${appUrl}. Set NEXT_PUBLIC_APP_URL="https://yourdomain.com" in production .env.`,
      },
      {
        id: "email_live",
        label: "Live Email Delivery (SMTP / Resend / Brevo)",
        ready: emailStatus.isLive,
        detail: emailStatus.isLive
          ? `Connected via ${emailStatus.provider.toUpperCase()} as ${emailStatus.fromEmail}`
          : `Currently in ${emailStatus.provider.toUpperCase()} mode. Configure EMAIL_PROVIDER + SMTP/Resend/Brevo keys in .env.`,
      },
      {
        id: "bank_details",
        label: "Official Bank, Easypaisa & JazzCash Updated",
        ready: bankCustomized,
        detail: bankCustomized
          ? `${bankConfig.bankName} (${bankConfig.bankAccountNumber}) active on Trade & Order screens.`
          : "Still using sample placeholder IBAN/numbers. Update your real bank & mobile wallet numbers below.",
      },
      {
        id: "jwt_secret",
        label: "Production JWT Signing Secret",
        ready: jwtStrong,
        detail: jwtStrong
          ? "Strong custom JWT_SECRET configured."
          : "Rotate JWT_SECRET & JWT_REFRESH_SECRET in production .env to random 64-char strings.",
      },
      {
        id: "demo_disabled",
        label: "Demo Login & Testnet Bypass Disabled",
        ready: demoLoginDisabled,
        detail: demoLoginDisabled
          ? "Demo login and 123456 2FA bypass are locked off."
          : 'Set ALLOW_DEMO_LOGIN="false" before launching publicly on the internet.',
      },
    ];

    const readyCount = checks.filter((c) => c.ready).length;

    return NextResponse.json({
      success: true,
      appUrl,
      emailStatus,
      readyCount,
      totalChecks: checks.length,
      checks,
    });
  } catch (error) {
    console.error("Go-live status GET error:", error);
    return NextResponse.json({ error: "Failed to run readiness checks" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_SETTINGS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const body = await req.json();
    const to = String(body?.to || authCheck.admin.email || "").trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return NextResponse.json({ error: "Please enter a valid recipient email address." }, { status: 400 });
    }

    const emailStatus = getEmailConfigStatus();
    const result = await sendTransactionalEmail({
      to,
      subject: "XRV Network — Live Email Delivery Verification",
      html: `<div style="font-family:Arial,sans-serif;padding:24px;background:#0b0e11;color:#e2e8f0;border-radius:12px;">
        <h2 style="color:#fbbf24;margin-top:0;">Email System Working!</h2>
        <p>This test email was sent from your <strong>XRV Network</strong> Admin Panel.</p>
        <p><strong>Provider:</strong> ${emailStatus.provider.toUpperCase()}<br/>
        <strong>From:</strong> ${emailStatus.fromName} &lt;${emailStatus.fromEmail}&gt;<br/>
        <strong>Sent at:</strong> ${new Date().toISOString()}</p>
      </div>`,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Email delivery failed", provider: emailStatus.provider },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      provider: emailStatus.provider,
      messageId: result.messageId,
      message:
        emailStatus.provider === "mock"
          ? `Mock test email logged for ${to}. Switch EMAIL_PROVIDER to smtp, resend, or brevo in .env for real inbox delivery.`
          : `Live test email sent to ${to} via ${emailStatus.provider.toUpperCase()}! (ID: ${result.messageId})`,
    });
  } catch (error: any) {
    console.error("Test email error:", error);
    return NextResponse.json({ error: error?.message || "Test email failed" }, { status: 500 });
  }
}
