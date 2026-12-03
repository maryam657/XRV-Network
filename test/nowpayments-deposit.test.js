const crypto = require("crypto");
const assert = require("assert");

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";
const IPN_SECRET =
  (process.env.NOWPAYMENTS_IPN_SECRET || "").trim() ||
  "xrv_local_mock_nowpayments_ipn_secret_key";

function sortObjectDeep(obj) {
  if (Array.isArray(obj)) return obj.map(sortObjectDeep);
  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj)
      .sort()
      .reduce((acc, k) => {
        acc[k] = sortObjectDeep(obj[k]);
        return acc;
      }, {});
  }
  return obj;
}

function signIpn(payload, secret = IPN_SECRET) {
  return crypto
    .createHmac("sha512", secret)
    .update(JSON.stringify(sortObjectDeep(payload)))
    .digest("hex");
}

function extractCookies(res) {
  const setCookie = res.headers.getSetCookie
    ? res.headers.getSetCookie()
    : [res.headers.get("set-cookie")].filter(Boolean);
  return setCookie.map((c) => c.split(";")[0]).join("; ");
}

async function runTests() {
  console.log("=================================================================");
  console.log("⚡ Running NOWPayments Auto-Deposit & IPN Webhook Test Suite");
  console.log("=================================================================\n");

  // 1. Health check on webhook & UI pages
  const healthRes = await fetch(`${BASE_URL}/api/webhooks/nowpayments`);
  assert.strictEqual(healthRes.status, 200, "Webhook GET health must return 200");
  const health = await healthRes.json();
  assert.strictEqual(health.ready, true, "Webhook must report ready=true");
  console.log(`✅ [PASS] Test 1: NOWPayments IPN receiver ready (Mode: ${health.mode})`);

  const pageRes = await fetch(`${BASE_URL}/funds/deposit`);
  assert.strictEqual(pageRes.status, 200, "/funds/deposit page must return HTTP 200");
  console.log("✅ [PASS] Test 2: User Auto-Deposit page (/funds/deposit) renders HTTP 200");

  // 2. Demo login to get user session cookie
  const loginRes = await fetch(`${BASE_URL}/api/auth/demo-login`, { method: "POST" });
  assert.strictEqual(loginRes.status, 200, "Demo login must succeed");
  const cookieHeader = extractCookies(loginRes);
  assert(cookieHeader.length > 0, "Auth cookie must be set");

  // Check initial wallet balance
  const balBeforeRes = await fetch(`${BASE_URL}/api/wallet/balance`, {
    headers: { Cookie: cookieHeader },
  });
  const balBeforeJson = await balBeforeRes.json();
  const initialBalance = balBeforeJson.wallet.available;
  console.log(`ℹ️  Initial Demo User USDT balance: $${initialBalance.toFixed(2)}`);

  // 3. Create NOWPayments deposit invoice for $75 USDT (BEP-20)
  const depositAmount = 75;
  const createRes = await fetch(`${BASE_URL}/api/deposits/nowpayments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      amountUsdt: depositAmount,
      payCurrency: "usdtbsc",
    }),
  });
  assert.strictEqual(createRes.status, 200, "Creating deposit invoice must return 200");
  const createJson = await createRes.json();
  assert(createJson.invoice?.orderId, "Invoice must have orderId");
  assert(createJson.invoice?.payAddress.startsWith("0x"), "BEP-20 address must start with 0x");
  assert(createJson.qrCodeDataUrl?.startsWith("data:image/png;base64,"), "QR code data URL must be generated");
  console.log(`✅ [PASS] Test 3: Created BEP-20 deposit invoice ${createJson.invoice.orderId} -> ${createJson.invoice.payAddress}`);

  const invoice = createJson.invoice;

  // 4. Reject forged/invalid IPN webhook signature
  const ipnPayload = {
    payment_id: invoice.paymentId,
    payment_status: "finished",
    pay_address: invoice.payAddress,
    price_amount: depositAmount,
    price_currency: "usd",
    pay_amount: depositAmount,
    actually_paid: depositAmount,
    pay_currency: "usdtbsc",
    order_id: invoice.orderId,
    payin_hash: `0x${crypto.randomBytes(32).toString("hex")}`,
  };

  const forgedRes = await fetch(`${BASE_URL}/api/webhooks/nowpayments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-nowpayments-sig": "deadbeef1234567890",
    },
    body: JSON.stringify(ipnPayload),
  });
  assert.strictEqual(forgedRes.status, 401, "Invalid HMAC-SHA512 signature must be rejected with 401");
  console.log("✅ [PASS] Test 4: Forged IPN webhook signature rejected (HTTP 401)");

  // 5. Send genuine HMAC-SHA512 signed IPN webhook -> automatic credit
  const validSig = signIpn(ipnPayload);
  const validRes = await fetch(`${BASE_URL}/api/webhooks/nowpayments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-nowpayments-sig": validSig,
    },
    body: JSON.stringify(ipnPayload),
  });
  assert.strictEqual(validRes.status, 200, "Valid signed IPN must return 200");
  const validJson = await validRes.json();
  assert.strictEqual(validJson.credited, true, "First valid IPN must credit user wallet");
  assert.strictEqual(validJson.status, "FINISHED", "Invoice status must be FINISHED");

  // Verify balance increased by exact $75 USDT
  const balAfterRes = await fetch(`${BASE_URL}/api/wallet/balance`, {
    headers: { Cookie: cookieHeader },
  });
  const balAfterJson = await balAfterRes.json();
  const afterBalance = balAfterJson.wallet.available;
  const diff = Math.round((afterBalance - initialBalance) * 100) / 100;
  assert.strictEqual(diff, depositAmount, `Wallet balance must increase by exactly $${depositAmount} USDT`);
  console.log(`✅ [PASS] Test 5: Signed IPN auto-credited +$${depositAmount.toFixed(2)} USDT instantly (New Balance: $${afterBalance.toFixed(2)})`);

  // 6. Replay duplicate IPN webhook -> idempotent protection (no double credit!)
  const replayRes = await fetch(`${BASE_URL}/api/webhooks/nowpayments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-nowpayments-sig": validSig,
    },
    body: JSON.stringify(ipnPayload),
  });
  assert.strictEqual(replayRes.status, 200, "Duplicate IPN must safely return 200");
  const replayJson = await replayRes.json();
  assert.strictEqual(replayJson.credited, false, "Duplicate IPN must NOT credit again");
  assert.strictEqual(replayJson.alreadyCredited, true, "Duplicate IPN must flag alreadyCredited=true");

  const balFinalRes = await fetch(`${BASE_URL}/api/wallet/balance`, {
    headers: { Cookie: cookieHeader },
  });
  const balFinalJson = await balFinalRes.json();
  assert.strictEqual(balFinalJson.wallet.available, afterBalance, "Balance must remain unchanged on duplicate IPN");
  console.log("✅ [PASS] Test 6: Idempotency guard prevented double-credit on duplicate IPN webhook");

  console.log("\n=================================================================");
  console.log("Results: 6/6 NOWPayments Auto-Deposit tests passed!");
  console.log("=================================================================\n");
}

runTests().catch((err) => {
  console.error("❌ NOWPayments test failed:", err);
  process.exit(1);
});
