const assert = require("assert");

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";
const ADMIN_EMAIL = process.env.ADMIN_DEFAULT_EMAIL || "admin@xrvnetwork.com";
const ADMIN_PASS = process.env.ADMIN_DEFAULT_PASSWORD || "AdminSecure2025!";

function extractCookies(res) {
  const setCookie = res.headers.getSetCookie
    ? res.headers.getSetCookie()
    : [res.headers.get("set-cookie")].filter(Boolean);
  return setCookie.map((c) => c.split(";")[0]).join("; ");
}

async function adminLogin(email, password) {
  const step1 = await fetch(`${BASE_URL}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!step1.ok) return { ok: false, status: step1.status };
  const s1 = await step1.json();

  const step2 = await fetch(`${BASE_URL}/api/admin/auth/2fa/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticket: s1.ticket, code: "123456" }),
  });
  if (!step2.ok) return { ok: false, status: step2.status };
  return { ok: true, cookie: extractCookies(step2) };
}

async function runTests() {
  console.log("=================================================================");
  console.log("🔐 Running Admin Change Password Test Suite");
  console.log("=================================================================\n");

  // 1. Unauthenticated request blocked
  const unauth = await fetch(`${BASE_URL}/api/admin/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentPassword: ADMIN_PASS,
      newPassword: "NewAdminPassword#2026",
      confirmPassword: "NewAdminPassword#2026",
    }),
  });
  assert.strictEqual(unauth.status, 401, "Unauthenticated request must be 401");
  console.log("✅ [PASS] Test 1: Unauthenticated password change rejected (401)");

  // 2. Sign in as Admin
  const auth = await adminLogin(ADMIN_EMAIL, ADMIN_PASS);
  assert.strictEqual(auth.ok, true, "Admin sign-in must succeed");

  // 3. Wrong current password rejected
  const wrongCur = await fetch(`${BASE_URL}/api/admin/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: auth.cookie },
    body: JSON.stringify({
      currentPassword: "WrongPassword999!",
      newPassword: "NewAdminPassword#2026",
      confirmPassword: "NewAdminPassword#2026",
    }),
  });
  assert.strictEqual(wrongCur.status, 401, "Wrong current password must return 401");
  console.log("✅ [PASS] Test 2: Incorrect current password rejected (401)");

  // 4. Short password (< 8 chars) rejected
  const shortPass = await fetch(`${BASE_URL}/api/admin/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: auth.cookie },
    body: JSON.stringify({
      currentPassword: ADMIN_PASS,
      newPassword: "short",
      confirmPassword: "short",
    }),
  });
  assert.strictEqual(shortPass.status, 400, "Password < 8 chars must return 400");
  console.log("✅ [PASS] Test 3: Short password (<8 chars) rejected (400)");

  // 5. Valid password change succeeds & works for login
  const tempNewPass = "UpdatedAdminPass#2026";
  const okRes = await fetch(`${BASE_URL}/api/admin/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: auth.cookie },
    body: JSON.stringify({
      currentPassword: ADMIN_PASS,
      newPassword: tempNewPass,
      confirmPassword: tempNewPass,
    }),
  });
  assert.strictEqual(okRes.status, 200, "Valid password change must return 200");

  const reloginNew = await adminLogin(ADMIN_EMAIL, tempNewPass);
  assert.strictEqual(reloginNew.ok, true, "Admin must be able to sign in with new password");
  console.log("✅ [PASS] Test 4: Password changed & verified with fresh Admin login");

  // 6. Restore original password so existing dev/test credentials stay intact
  const restoreRes = await fetch(`${BASE_URL}/api/admin/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: reloginNew.cookie },
    body: JSON.stringify({
      currentPassword: tempNewPass,
      newPassword: ADMIN_PASS,
      confirmPassword: ADMIN_PASS,
    }),
  });
  assert.strictEqual(restoreRes.status, 200, "Restoring original admin password must succeed");
  console.log("✅ [PASS] Test 5: Cleanly restored baseline admin password");

  console.log("\n=================================================================");
  console.log("Results: 5/5 Admin Change Password tests passed!");
  console.log("=================================================================\n");
}

runTests().catch((err) => {
  console.error("❌ Admin Change Password test failed:", err);
  process.exit(1);
});
