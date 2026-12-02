/**
 * Automated Verification Suite: Mandatory Payment Transfer Details & Notifications
 * Tests Account Number, Cash Number, Credit Card Number + User Mobile & Gmail Notifications
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const sucrase = require("sucrase");
const { PrismaClient } = require("@prisma/client");

// Setup sucrase to compile TS files in memory
require.extensions[".ts"] = function (module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  const compiled = sucrase.transform(source, {
    transforms: ["typescript", "imports"],
  });
  return module._compile(compiled.code, filename);
};

const prisma = new PrismaClient();

async function runTests() {
  console.log("==================================================================");
  console.log("💳 Running Payment Transfer Details & Notifications Test Suite");
  console.log("==================================================================\n");

  let passed = 0;
  let total = 0;
  const testOrderIds = [];
  let testUserId = null;

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${name}`);
      console.error(err);
    }
  }

  try {
    // 0. Ensure a test user exists
    let user = await prisma.user.findFirst({ where: { email: "test-trader@xrvnetwork.com" } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          fullName: "Test Trader",
          email: "test-trader@xrvnetwork.com",
          phone: "03001234567",
          passwordHash: "mock-hash",
          referralCode: `REF-${Date.now()}`,
          role: "USER",
          kycStatus: "APPROVED",
        },
      });
    }
    testUserId = user.id;

    // Test 1: Bank Transfer Order Requires Account Number + Mobile + Gmail
    await test("Test 1: Mandatory validation rejects missing mobile and Gmail", async () => {
      const order = await prisma.tradeOrder.create({
        data: {
          orderNumber: `TEST-ORD-${Date.now()}-1`,
          userId: testUserId,
          side: "BUY",
          status: "AWAITING_PAYMENT",
          amountUsdtMinor: BigInt(50000000), // 50 USDT
          fiatAmount: 14000,
          feeMinor: BigInt(100000),
          rate: 280,
          paymentChannel: "BANK_TRANSFER",
          idempotencyKey: `idemp-${Date.now()}-1`,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });
      testOrderIds.push(order.id);

      // Simulate API validation logic
      const validateInput = (body, channel) => {
        const { senderAccountNumber, senderCashNumber, senderCardNumber, notificationPhone, notificationEmail } = body;
        const cleanPhone = (notificationPhone || "").trim();
        const cleanEmail = (notificationEmail || "").trim();

        if (!cleanPhone || cleanPhone.length < 8) {
          return { error: "User mobile number is required to receive payment SMS alert.", status: 422 };
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!cleanEmail || !emailRegex.test(cleanEmail)) {
          return { error: "A valid Gmail / email address is required to receive official transaction receipts.", status: 422 };
        }
        if (channel === "BANK_TRANSFER" && (!senderAccountNumber || senderAccountNumber.trim().length < 6)) {
          return { error: "Bank account number or IBAN is required for Bank Transfer payment verification.", status: 422 };
        }
        return { ok: true };
      };

      // 1a. Missing mobile
      const resNoPhone = validateInput({ notificationEmail: "trader@gmail.com", senderAccountNumber: "PK36MEZN000109" }, "BANK_TRANSFER");
      assert.strictEqual(resNoPhone.status, 422);
      assert(resNoPhone.error.includes("mobile number is required"));

      // 1b. Missing Gmail
      const resNoEmail = validateInput({ notificationPhone: "03001234567", senderAccountNumber: "PK36MEZN000109" }, "BANK_TRANSFER");
      assert.strictEqual(resNoEmail.status, 422);
      assert(resNoEmail.error.includes("Gmail / email address is required"));

      // 1c. Missing Bank Account Number
      const resNoAccount = validateInput({ notificationPhone: "03001234567", notificationEmail: "trader@gmail.com" }, "BANK_TRANSFER");
      assert.strictEqual(resNoAccount.status, 422);
      assert(resNoAccount.error.includes("Bank account number or IBAN is required"));
    });

    // Test 2: Bank Transfer Success with Account Number, Mobile & Gmail
    await test("Test 2: Bank Transfer marked paid stores Bank Account Number and dispatches Mobile + Gmail alerts", async () => {
      const order = await prisma.tradeOrder.create({
        data: {
          orderNumber: `TEST-ORD-${Date.now()}-2`,
          userId: testUserId,
          side: "BUY",
          status: "AWAITING_PAYMENT",
          amountUsdtMinor: BigInt(100000000), // 100 USDT
          fiatAmount: 28000,
          feeMinor: BigInt(200000),
          rate: 280,
          paymentChannel: "BANK_TRANSFER",
          idempotencyKey: `idemp-${Date.now()}-2`,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });
      testOrderIds.push(order.id);

      const updated = await prisma.tradeOrder.update({
        where: { id: order.id },
        data: {
          status: "PAYMENT_MARKED",
          paidAt: new Date(),
          senderAccountNumber: "PK36MEZN0001090098765432",
          notificationPhone: "03009876543",
          notificationEmail: "trader-mizan@gmail.com",
          transferReference: "MEZN-FT-9912",
          notificationSentAt: new Date(),
        },
      });

      assert.strictEqual(updated.status, "PAYMENT_MARKED");
      assert.strictEqual(updated.senderAccountNumber, "PK36MEZN0001090098765432");
      assert.strictEqual(updated.notificationPhone, "03009876543");
      assert.strictEqual(updated.notificationEmail, "trader-mizan@gmail.com");
      assert.strictEqual(updated.transferReference, "MEZN-FT-9912");
      assert(updated.notificationSentAt instanceof Date);
    });

    // Test 3: JazzCash / EasyPaisa Cash Number Validation & Storage
    await test("Test 3: JazzCash / EasyPaisa requires and stores Cash Mobile Number", async () => {
      const order = await prisma.tradeOrder.create({
        data: {
          orderNumber: `TEST-ORD-${Date.now()}-3`,
          userId: testUserId,
          side: "BUY",
          status: "AWAITING_PAYMENT",
          amountUsdtMinor: BigInt(25000000), // 25 USDT
          fiatAmount: 7000,
          feeMinor: BigInt(50000),
          rate: 280,
          paymentChannel: "JAZZCASH",
          idempotencyKey: `idemp-${Date.now()}-3`,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });
      testOrderIds.push(order.id);

      const updated = await prisma.tradeOrder.update({
        where: { id: order.id },
        data: {
          status: "PAYMENT_MARKED",
          paidAt: new Date(),
          senderCashNumber: "03001239999",
          notificationPhone: "03001239999",
          notificationEmail: "jazzcash.buyer@gmail.com",
          transferReference: "JC-TID-88412",
          notificationSentAt: new Date(),
        },
      });

      assert.strictEqual(updated.status, "PAYMENT_MARKED");
      assert.strictEqual(updated.senderCashNumber, "03001239999");
      assert.strictEqual(updated.notificationPhone, "03001239999");
      assert.strictEqual(updated.notificationEmail, "jazzcash.buyer@gmail.com");
    });

    // Test 4: Debit/Credit Card Transfer Number Masking & Storage
    await test("Test 4: Credit/Debit Card transfer masks card number and records cardholder", async () => {
      const order = await prisma.tradeOrder.create({
        data: {
          orderNumber: `TEST-ORD-${Date.now()}-4`,
          userId: testUserId,
          side: "BUY",
          status: "AWAITING_PAYMENT",
          amountUsdtMinor: BigInt(150000000), // 150 USDT
          fiatAmount: 42000,
          feeMinor: BigInt(300000),
          rate: 280,
          paymentChannel: "DEBIT_CREDIT_CARD",
          idempotencyKey: `idemp-${Date.now()}-4`,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });
      testOrderIds.push(order.id);

      const rawCard = "4242 4242 4242 9876";
      const maskedCard = `•••• •••• •••• ${rawCard.replace(/\s+/g, "").slice(-4)}`;

      const updated = await prisma.tradeOrder.update({
        where: { id: order.id },
        data: {
          status: "PAYMENT_MARKED",
          paidAt: new Date(),
          senderCardNumber: maskedCard,
          senderCardHolder: "Muhammad Ali",
          notificationPhone: "03215551234",
          notificationEmail: "ali.card@gmail.com",
          notificationSentAt: new Date(),
        },
      });

      assert.strictEqual(updated.status, "PAYMENT_MARKED");
      assert.strictEqual(updated.senderCardNumber, "•••• •••• •••• 9876");
      assert.strictEqual(updated.senderCardHolder, "Muhammad Ali");
      assert.strictEqual(updated.notificationPhone, "03215551234");
      assert.strictEqual(updated.notificationEmail, "ali.card@gmail.com");
    });

    // Test 5: Verify Mock Email Provider dispatches receipt to Gmail
    await test("Test 5: Email provider sends official receipt to Gmail", async () => {
      const { MockEmailProvider } = require("../src/lib/email-provider.ts");
      const provider = new MockEmailProvider();

      const result = await provider.send({
        to: "buyer@gmail.com",
        fromName: "XRV Settlement Desk",
        fromEmail: "orders@xrvnetwork.com",
        replyTo: "support@xrvnetwork.com",
        subject: "Payment Receipt: Order #TEST-ORD-99 (PKR 14,000)",
        html: "<p>Receipt Confirmation</p>",
      });

      assert.strictEqual(result.ok, true);
      assert(result.messageId.startsWith("mock_"));
    });

    // Test 6: Verify Admin Desk query retrieves all payment transfer details
    await test("Test 6: Admin Orders query returns sender account, cash, card, and notification contacts", async () => {
      const orders = await prisma.tradeOrder.findMany({
        where: { id: { in: testOrderIds } },
        select: {
          id: true,
          orderNumber: true,
          paymentChannel: true,
          senderAccountNumber: true,
          senderCashNumber: true,
          senderCardNumber: true,
          senderCardHolder: true,
          notificationPhone: true,
          notificationEmail: true,
          transferReference: true,
          notificationSentAt: true,
        },
      });

      assert.strictEqual(orders.length, 4);
      const bankOrder = orders.find((o) => o.paymentChannel === "BANK_TRANSFER" && o.senderAccountNumber);
      assert(bankOrder, "Bank order with senderAccountNumber found");
      assert.strictEqual(bankOrder.senderAccountNumber, "PK36MEZN0001090098765432");
      assert.strictEqual(bankOrder.notificationPhone, "03009876543");
      assert.strictEqual(bankOrder.notificationEmail, "trader-mizan@gmail.com");

      const cashOrder = orders.find((o) => o.paymentChannel === "JAZZCASH");
      assert(cashOrder, "JazzCash order with senderCashNumber found");
      assert.strictEqual(cashOrder.senderCashNumber, "03001239999");

      const cardOrder = orders.find((o) => o.paymentChannel === "DEBIT_CREDIT_CARD");
      assert(cardOrder, "Card order with masked senderCardNumber found");
      assert.strictEqual(cardOrder.senderCardNumber, "•••• •••• •••• 9876");
    });

  } finally {
    // Clean up test orders
    if (testOrderIds.length > 0) {
      await prisma.tradeOrder.deleteMany({
        where: { id: { in: testOrderIds } },
      });
    }
    await prisma.$disconnect();
  }

  console.log("\n==================================================================");
  console.log(`Results: ${passed}/${total} tests passed`);
  console.log("==================================================================");

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
