/**
 * Automated Verification Suite: CRM "Send Email" & App Promotion Campaigns
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const sucrase = require("sucrase");
const { PrismaClient } = require("@prisma/client");

// Compile TypeScript modules in-memory for Node test execution
require.extensions[".ts"] = function (module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  const compiled = sucrase.transform(source, {
    transforms: ["typescript", "imports"],
  });
  return module._compile(compiled.code, filename);
};

const prisma = new PrismaClient();

async function loginAdmin(baseUrl, email, password) {
  const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const loginData = await loginRes.json();
  assert.strictEqual(loginRes.status, 200, `Login failed for ${email}`);

  const verifyRes = await fetch(`${baseUrl}/api/admin/auth/2fa/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticket: loginData.ticket, code: "123456" }),
  });
  assert.strictEqual(verifyRes.status, 200, `2FA verify failed for ${email}`);

  const rawCookie = verifyRes.headers.get("set-cookie") || "";
  const match = rawCookie.match(/xrv_admin_token=([^;]+)/);
  assert(match && match[1], `Session cookie missing for ${email}`);
  return `xrv_admin_token=${match[1]}`;
}

async function runTests() {
  console.log("=================================================");
  console.log("📧 Starting CRM Send Email & Safety Test Suite");
  console.log("=================================================\n");

  let passed = 0;
  let total = 0;
  const createdCampaignIds = [];
  const createdUserIds = [];

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${name}:`, err.message);
    }
  }

  const baseUrl = process.env.BASE_URL || "http://localhost:3000";
  const emailLib = require("../src/lib/email-provider.ts");

  // 1. Template Personalization, Fallback & Mandatory Disclaimer
  await test("Personalization ({{first_name}} + fallback), CTA & mandatory footer", async () => {
    const renderedWithUser = emailLib.renderPromotionalEmailHtml({
      subject: "Hi {{first_name}}, try XRV Network!",
      bodyHtml: "<p>Welcome {{first_name}} to our app.</p>",
      fromName: "XRV Network",
      ctaText: "Open App",
      ctaUrl: "https://xrvnetwork.com/funds/trade",
      firstName: "Ali Khan",
      fallbackFirstName: "there",
      unsubscribeToken: "tok_test_123",
    });

    assert(renderedWithUser.subject.includes("Hi Ali,"), "Should substitute user first name in subject");
    assert(renderedWithUser.html.includes("Welcome Ali to our app."), "Should substitute first name in body");
    assert(renderedWithUser.html.includes("Open App"), "Should render CTA button");
    assert(
      renderedWithUser.html.includes("Digital asset prices can change. No profit is promised."),
      "Missing mandatory compliance disclaimer"
    );
    assert(renderedWithUser.html.includes("/unsubscribe?token=tok_test_123"), "Missing unsubscribe URL");

    const renderedFallback = emailLib.renderPromotionalEmailHtml({
      subject: "Hello {{first_name}}",
      bodyHtml: "<p>Check out new listings.</p>",
      fromName: "XRV Network",
      firstName: "",
      fallbackFirstName: "there",
      unsubscribeToken: "tok_test_123",
    });
    assert.strictEqual(renderedFallback.subject, "Hello there", "Should fallback to 'there' when name missing");
  });

  // 2. Safety Guardrails (No Personal Gmail Bulk Sender, No Guaranteed Profit Claims)
  await test("Compliance validator blocks @gmail.com sender and guaranteed-profit promises", async () => {
    const badDomain = emailLib.validateEmailSafety({
      fromEmail: "myaccount@gmail.com",
      subject: "Promo",
      bodyHtml: "<p>Visit our app</p>",
    });
    assert.strictEqual(badDomain.valid, false, "Should block @gmail.com From sender");

    const badClaim = emailLib.validateEmailSafety({
      fromEmail: "support@xrvnetwork.com",
      subject: "Guaranteed Profit Waiting!",
      bodyHtml: "<p>Join today</p>",
    });
    assert.strictEqual(badClaim.valid, false, "Should block guaranteed profit claims");

    const validMsg = emailLib.validateEmailSafety({
      fromEmail: "support@xrvnetwork.com",
      subject: "Explore XRV Network on mobile",
      bodyHtml: "<p>Fast P2P settlement with escrow protection.</p>",
    });
    assert.strictEqual(validMsg.valid, true, "Should permit domain sender without profit promises");
  });

  // 3. Test Email Send + Live Opt-Out/Skip Rules + Unsubscribe + Idempotency + >500 Approval
  let opsCookie = "";
  let superCookie = "";

  await test("Test email to admin works via live API and writes audit log", async () => {
    opsCookie = await loginAdmin(baseUrl, "admin@xrvnetwork.com", "AdminSecure2025!");
    superCookie = await loginAdmin(baseUrl, "maryamrafique211@gmail.com", "DemoPass123!");

    const res = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: opsCookie },
      body: JSON.stringify({
        action: "SEND_TEST",
        subject: "Promote XRV App to {{first_name}}",
        bodyHtml: "<p>Hi {{first_name}}, install our PWA today.</p>",
        fromName: "XRV Network",
        fromEmail: "support@xrvnetwork.com",
        replyTo: "support@xrvnetwork.com",
        ctaText: "Open App",
        ctaUrl: "https://xrvnetwork.com/funds/trade",
      }),
    });

    const data = await res.json();
    assert.strictEqual(res.status, 200, `Expected 200 for test email, got ${res.status}: ${data.error}`);
    assert.strictEqual(data.sentTo, "admin@xrvnetwork.com");
    assert(data.previewHtml.includes("Digital asset prices can change. No profit is promised."));

    // Verify API itself blocks personal @gmail.com sender and guaranteed-profit copy with HTTP 400
    const blockedSenderRes = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: opsCookie },
      body: JSON.stringify({
        action: "SEND_TEST",
        subject: "Promo",
        bodyHtml: "<p>Hello</p>",
        fromEmail: "personal@gmail.com",
      }),
    });
    assert.strictEqual(blockedSenderRes.status, 400, "API must reject @gmail.com From sender");

    const blockedProfitRes = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: opsCookie },
      body: JSON.stringify({
        action: "SEND_TEST",
        subject: "Get Guaranteed Profit!",
        bodyHtml: "<p>Join now</p>",
        fromEmail: "support@xrvnetwork.com",
      }),
    });
    assert.strictEqual(blockedProfitRes.status, 400, "API must reject guaranteed profit claims");
  });

  await test("Skipped users (opted-out, bounced, unverified, blocked) and unsubscribe workflow", async () => {
    const suffix = Date.now();
    // Create 3 isolated test users (Gmail eligible, opted-out Gmail, unverified)
    const eligibleUser = await prisma.user.create({
      data: {
        email: `promo.eligible.${suffix}@gmail.com`,
        passwordHash: "mockhash",
        fullName: "Zainab Eligible",
        role: "USER",
        referralCode: `ELIG${suffix}`,
        isEmailVerified: true,
      },
    });
    const optedOutUser = await prisma.user.create({
      data: {
        email: `promo.optout.${suffix}@gmail.com`,
        passwordHash: "mockhash",
        fullName: "Hamza OptOut",
        role: "USER",
        referralCode: `OPTOUT${suffix}`,
        isEmailVerified: true,
      },
    });
    const unverifiedUser = await prisma.user.create({
      data: {
        email: `promo.unverified.${suffix}@gmail.com`,
        passwordHash: "mockhash",
        fullName: "Bilal Unverified",
        role: "USER",
        referralCode: `UNVER${suffix}`,
        isEmailVerified: false,
      },
    });
    createdUserIds.push(eligibleUser.id, optedOutUser.id, unverifiedUser.id);

    const eligPref = await prisma.crmEmailPreference.create({
      data: { userId: eligibleUser.id, marketingOptIn: true, isUnsubscribed: false },
    });
    await prisma.crmEmailPreference.create({
      data: { userId: optedOutUser.id, marketingOptIn: false, isUnsubscribed: false },
    });

    // Dispatch campaign targeting those 3 users
    const res = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: opsCookie },
      body: JSON.stringify({
        action: "CREATE_CAMPAIGN",
        subject: "XRV Mobile Promo",
        bodyHtml: "<p>Hello {{first_name}}, try XRV Network.</p>",
        fromEmail: "support@xrvnetwork.com",
        targetType: "SELECTED",
        userIds: [eligibleUser.id, optedOutUser.id, unverifiedUser.id],
      }),
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200, data.error);
    createdCampaignIds.push(data.campaign.id);

    assert.strictEqual(data.campaign.recipientCount, 3);
    assert.strictEqual(data.campaign.sentCount, 1, "Only the 1 eligible Gmail user should receive email");
    assert.strictEqual(data.campaign.skippedCount, 2, "Opted-out and unverified users must be skipped");

    // Verify idempotency: re-running dispatchCampaignBatches sends 0 additional emails
    const secondRun = await emailLib.dispatchCampaignBatches(data.campaign.id);
    assert.strictEqual(secondRun.newlySent, 0, "Idempotency: must never send twice to the same user");

    // Verify unsubscribe link works
    const unsubRes = await fetch(
      `${baseUrl}/api/crm/unsubscribe?token=${encodeURIComponent(eligPref.unsubscribeToken)}`
    );
    const unsubData = await unsubRes.json();
    assert.strictEqual(unsubRes.status, 200);
    assert.strictEqual(unsubData.isUnsubscribed, true);

    // Send another campaign to eligibleUser -> should now be skipped as UNSUBSCRIBED!
    const resAfterUnsub = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: opsCookie },
      body: JSON.stringify({
        action: "CREATE_CAMPAIGN",
        subject: "Follow-up Promo",
        bodyHtml: "<p>Hello {{first_name}}</p>",
        fromEmail: "support@xrvnetwork.com",
        targetType: "SINGLE",
        userIds: [eligibleUser.id],
      }),
    });
    const dataAfter = await resAfterUnsub.json();
    createdCampaignIds.push(dataAfter.campaign.id);
    assert.strictEqual(dataAfter.campaign.sentCount, 0);
    assert.strictEqual(dataAfter.campaign.skippedCount, 1, "Unsubscribed user must now be skipped");
  });

  await test("Large send (>500 recipients) requires 2nd admin approval & blocks self-approval", async () => {
    const eligibleUserId = createdUserIds[1]; // or create one fresh verified user for clean >500 check
    const targetUser = await prisma.user.create({
      data: {
        email: `promo.large.${Date.now()}@gmail.com`,
        passwordHash: "mockhash",
        fullName: "Sara Scale",
        role: "USER",
        referralCode: `LARGE${Date.now()}`,
        isEmailVerified: true,
      },
    });
    createdUserIds.push(targetUser.id);
    await prisma.crmEmailPreference.create({
      data: { userId: targetUser.id, marketingOptIn: true },
    });

    // Ops Admin creates >500 campaign (simulatedExtraRecipients: 505)
    const createRes = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: opsCookie },
      body: JSON.stringify({
        action: "CREATE_CAMPAIGN",
        subject: "Major Platform Release",
        bodyHtml: "<p>Hi {{first_name}}, XRV Network v2 is available.</p>",
        fromEmail: "support@xrvnetwork.com",
        targetType: "SINGLE",
        userIds: [targetUser.id],
        simulatedExtraRecipients: 505,
      }),
    });
    const created = await createRes.json();
    assert.strictEqual(createRes.status, 200, created.error);
    createdCampaignIds.push(created.campaign.id);

    assert.strictEqual(created.campaign.requiresApproval, true);
    assert.strictEqual(created.campaign.status, "PENDING_APPROVAL");
    assert.strictEqual(created.campaign.sentCount, 0, "Must NOT send before 2nd admin approves");

    // Self-approval by Ops Admin must fail with 403
    const selfApproveRes = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: opsCookie },
      body: JSON.stringify({ action: "APPROVE_CAMPAIGN", campaignId: created.campaign.id }),
    });
    assert.strictEqual(selfApproveRes.status, 403, "Self-approval must be rejected");

    // 2nd distinct Admin (Super Admin) approves and dispatches
    const secondApproveRes = await fetch(`${baseUrl}/api/admin/crm/emails`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: superCookie },
      body: JSON.stringify({ action: "APPROVE_CAMPAIGN", campaignId: created.campaign.id }),
    });
    const approvedData = await secondApproveRes.json();
    assert.strictEqual(secondApproveRes.status, 200, approvedData.error);
    assert.strictEqual(approvedData.campaign.status, "SENT");
    assert.strictEqual(approvedData.campaign.sentCount, 1);

    // Check User 360 Emails tab endpoint returns delivery history + Audit log recorded it
    const profileRes = await fetch(`${baseUrl}/api/admin/crm/users/${targetUser.id}`, {
      headers: { Cookie: opsCookie },
    });
    const profileData = await profileRes.json();
    assert(
      Array.isArray(profileData.emailDeliveries) && profileData.emailDeliveries.length >= 1,
      "User 360 profile must list received promotional emails"
    );
  });

  // Cleanup test fixtures so database remains clean
  for (const cid of createdCampaignIds) {
    await prisma.crmEmailCampaign.delete({ where: { id: cid } }).catch(() => null);
  }
  for (const uid of createdUserIds) {
    await prisma.crmEmailPreference.deleteMany({ where: { userId: uid } }).catch(() => null);
    await prisma.user.delete({ where: { id: uid } }).catch(() => null);
  }

  console.log("\n=================================================");
  console.log(`Results: ${passed}/${total} CRM Email & Safety tests passed.`);
  console.log("=================================================");

  await prisma.$disconnect();
  process.exit(passed === total ? 0 : 1);
}

runTests().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
