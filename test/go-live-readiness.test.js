const assert = require("assert");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

async function runTests() {
  console.log("=================================================================");
  console.log("🚀 Running Live Website Readiness (Auth, Email, Bank & Security)");
  console.log("=================================================================\n");

  // 1. Health endpoint & security headers
  const healthRes = await fetch(`${BASE_URL}/api/health`);
  assert.strictEqual(healthRes.status, 200, "/api/health must return 200");
  const healthJson = await healthRes.json();
  assert.strictEqual(healthJson.status, "ok");
  assert.strictEqual(healthJson.database, "connected");
  assert.strictEqual(healthRes.headers.get("x-frame-options"), "DENY");
  assert.strictEqual(healthRes.headers.get("x-content-type-options"), "nosniff");
  console.log("✅ [PASS] Test 1: /api/health connected & HTTP security headers active");

  // 2. Verify NO hardcoded admin passwords leak on /login or /admin/login
  const loginHtml = await (await fetch(`${BASE_URL}/login`)).text();
  const adminLoginHtml = await (await fetch(`${BASE_URL}/admin/login`)).text();
  assert(!loginHtml.includes("AdminSecure2025!"), "Admin password must NOT appear on /login");
  assert(!loginHtml.includes("DemoPass123!"), "Demo password must NOT appear on /login");
  assert(!adminLoginHtml.includes("AdminSecure2025!"), "Admin password must NOT appear on /admin/login");
  assert(!adminLoginHtml.includes("DemoPass123!"), "Demo password must NOT appear on /admin/login");
  console.log("✅ [PASS] Test 2: Zero hardcoded admin passwords exposed on public login pages");

  // 3. Real User Registration -> Sign-In -> Forgot Password -> Reset Password -> New Sign-In
  const testEmail = `golive_${Date.now()}@example.com`;
  const initialPass = "InitialPass#2026";
  const newPass = "UpdatedSecure#2026";

  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Live Readiness User",
      email: testEmail,
      password: initialPass,
      confirmPassword: initialPass,
    }),
  });
  assert.strictEqual(regRes.status, 200, "User registration must return 200");
  const regJson = await regRes.json();
  assert.strictEqual(regJson.success, true);

  // Sign in with initial password
  const signIn1 = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: initialPass }),
  });
  assert.strictEqual(signIn1.status, 200, "Sign-in with initial password must return 200");
  console.log("✅ [PASS] Test 3: Registration (with welcome email hook) & Sign-In verified");

  // Forgot password -> generates real reset link
  const forgotRes = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail }),
  });
  assert.strictEqual(forgotRes.status, 200, "Forgot password must return 200");
  const forgotJson = await forgotRes.json();
  assert(forgotJson.devPreviewUrl, "Local mock mode should return devPreviewUrl for testing");
  const resetToken = new URL(forgotJson.devPreviewUrl).searchParams.get("token");
  assert(resetToken && resetToken.length >= 32, "Reset token must be strong hex");

  // Reset password
  const resetRes = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: resetToken,
      password: newPass,
      confirmPassword: newPass,
    }),
  });
  assert.strictEqual(resetRes.status, 200, "Reset password must succeed");

  // Confirm old password fails & new password succeeds
  const oldPassTry = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: initialPass }),
  });
  assert.strictEqual(oldPassTry.status, 401, "Old password must be rejected after reset");

  const newPassTry = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: newPass }),
  });
  assert.strictEqual(newPassTry.status, 200, "New password must succeed after reset");
  console.log("✅ [PASS] Test 4: Real Forgot-Password & Reset-Password flow verified end-to-end");

  // 4. Dynamic official bank/Easypaisa/JazzCash details API
  const bankRes = await fetch(`${BASE_URL}/api/settings/payment-details`);
  assert.strictEqual(bankRes.status, 200, "/api/settings/payment-details must return 200");
  const bankJson = await bankRes.json();
  assert(bankJson.destinations?.BANK_TRANSFER?.number, "Official Bank IBAN must be returned");
  assert(bankJson.destinations?.EASYPAISA?.number, "Official Easypaisa number must be returned");
  assert(bankJson.destinations?.JAZZCASH?.number, "Official JazzCash number must be returned");
  console.log(`✅ [PASS] Test 5: Dynamic Official Bank Details API active (${bankJson.destinations.BANK_TRANSFER.bank})`);

  // 5. Pages render cleanly
  for (const p of ["/forgot-password", "/reset-password", "/login", "/register"]) {
    const r = await fetch(`${BASE_URL}${p}`);
    assert.strictEqual(r.status, 200, `${p} must return HTTP 200`);
  }
  console.log("✅ [PASS] Test 6: All authentication & recovery pages render HTTP 200");

  // Clean up test user
  await prisma.passwordResetToken.deleteMany({ where: { email: testEmail } });
  const created = await prisma.user.findUnique({ where: { email: testEmail } });
  if (created) {
    await prisma.crmEmailPreference.deleteMany({ where: { userId: created.id } });
    await prisma.ledgerAccount.deleteMany({ where: { userId: created.id } });
    await prisma.activityLog.deleteMany({ where: { userId: created.id } });
    await prisma.user.delete({ where: { id: created.id } });
  }
  await prisma.$disconnect();

  console.log("\n=================================================================");
  console.log("Results: 6/6 Live Website Readiness tests passed!");
  console.log("=================================================================\n");
}

runTests().catch(async (err) => {
  console.error("❌ Go-Live Readiness test failed:", err);
  await prisma.$disconnect();
  process.exit(1);
});
