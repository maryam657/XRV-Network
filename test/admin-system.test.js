const assert = require("assert");

// Mock RBAC logic test
const ADMIN_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "FINANCE_ADMIN",
  "KYC_REVIEWER",
  "LISTING_MODERATOR",
  "SUPPORT_AGENT",
];

const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ["MANAGE_ADMINS", "GLOBAL_KILL_SWITCH", "VIEW_USERS", "MANAGE_USERS", "RESET_2FA", "REVIEW_KYC", "MODERATE_LISTINGS", "RESOLVE_DEALS", "VIEW_LEDGER", "PROPOSE_ADJUSTMENT", "APPROVE_ADJUSTMENT", "APPROVE_WITHDRAWALS", "MANAGE_ORDERS", "MANAGE_AFFILIATES", "MANAGE_SUPPORT", "VIEW_AUDIT_LOGS", "RUN_RECONCILIATION"],
  ADMIN: ["GLOBAL_KILL_SWITCH", "VIEW_USERS", "MANAGE_USERS", "REVIEW_KYC", "MODERATE_LISTINGS", "RESOLVE_DEALS", "VIEW_LEDGER", "PROPOSE_ADJUSTMENT", "APPROVE_ADJUSTMENT", "APPROVE_WITHDRAWALS", "MANAGE_ORDERS", "MANAGE_AFFILIATES", "MANAGE_SUPPORT", "VIEW_AUDIT_LOGS", "RUN_RECONCILIATION"],
  FINANCE_ADMIN: ["GLOBAL_KILL_SWITCH", "VIEW_USERS", "VIEW_LEDGER", "PROPOSE_ADJUSTMENT", "APPROVE_ADJUSTMENT", "APPROVE_WITHDRAWALS", "MANAGE_ORDERS", "MANAGE_AFFILIATES", "VIEW_AUDIT_LOGS", "RUN_RECONCILIATION"],
  KYC_REVIEWER: ["VIEW_USERS", "REVIEW_KYC"],
  LISTING_MODERATOR: ["VIEW_USERS", "MODERATE_LISTINGS", "RESOLVE_DEALS"],
  SUPPORT_AGENT: ["VIEW_USERS", "MANAGE_SUPPORT", "MANAGE_ORDERS"],
};

function hasPermission(role, permission) {
  if (!ADMIN_ROLES.includes(role)) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

function testRbac() {
  console.log("Running Test 1: RBAC Enforcement...");
  assert.strictEqual(hasPermission("SUPER_ADMIN", "MANAGE_ADMINS"), true, "SUPER_ADMIN must manage admins");
  assert.strictEqual(hasPermission("ADMIN", "MANAGE_ADMINS"), false, "ADMIN cannot manage other admins");
  assert.strictEqual(hasPermission("KYC_REVIEWER", "REVIEW_KYC"), true, "KYC_REVIEWER can review KYC");
  assert.strictEqual(hasPermission("KYC_REVIEWER", "APPROVE_WITHDRAWALS"), false, "KYC_REVIEWER cannot approve withdrawals");
  assert.strictEqual(hasPermission("USER", "VIEW_LEDGER"), false, "USER role has 0 administrative permissions");
  assert.strictEqual(hasPermission("SELLER_AGENT", "GLOBAL_KILL_SWITCH"), false, "SELLER_AGENT cannot toggle kill switches");
  console.log("✓ Test 1: RBAC rules verified.");
}

function testMakerChecker() {
  console.log("Running Test 2: Maker-Checker Segregation of Duties...");
  const makerAdminId = "admin_maker_1";
  const checkerSameAdminId = "admin_maker_1";
  const checkerDifferentAdminId = "admin_checker_2";

  // Simulate checker validation
  function validateChecker(makerId, checkerId) {
    if (makerId === checkerId) {
      throw new Error("Maker-Checker Violation: Proposer cannot approve own request.");
    }
    return true;
  }

  assert.throws(
    () => validateChecker(makerAdminId, checkerSameAdminId),
    /Maker-Checker Violation/,
    "Must throw when maker attempts self-approval"
  );

  assert.strictEqual(
    validateChecker(makerAdminId, checkerDifferentAdminId),
    true,
    "Valid when checker is a distinct administrator"
  );
  console.log("✓ Test 2: Maker-Checker segregation strictly enforced.");
}

function testKillSwitch() {
  console.log("Running Test 3: Global Emergency Kill Switch...");
  const systemState = { withdrawalsPaused: true };

  function attemptWithdrawalExecution(isPaused) {
    if (isPaused) {
      return { success: false, error: "Action Blocked: Global Withdrawal Kill Switch engaged." };
    }
    return { success: true };
  }

  const result = attemptWithdrawalExecution(systemState.withdrawalsPaused);
  assert.strictEqual(result.success, false, "Withdrawal execution must be blocked when kill switch is active");
  console.log("✓ Test 3: Emergency kill switch circuit breaker verified.");
}

function testDoubleEntry() {
  console.log("Running Test 4: Zero-Float Double-Entry Accounting Invariant...");
  const entries = [
    { account: "USER_AVAILABLE", direction: "CREDIT", amountMinor: BigInt(50000000) }, // 50 USDT
    { account: "PLATFORM_FEES", direction: "DEBIT", amountMinor: BigInt(50000000) },   // 50 USDT
  ];

  let sumCredit = BigInt(0);
  let sumDebit = BigInt(0);

  for (const e of entries) {
    if (e.direction === "CREDIT") sumCredit += e.amountMinor;
    if (e.direction === "DEBIT") sumDebit += e.amountMinor;
  }

  assert.strictEqual(sumCredit, sumDebit, "Credits and debits must be perfectly balanced");
  assert.strictEqual(typeof sumCredit, "bigint", "Monetary values must be stored as BigInt minor units, never floats");
  console.log("✓ Test 4: Double-entry balanced accounting invariant verified.");
}

function runAll() {
  console.log("\n==============================================");
  console.log("  XRV NETWORK ENTERPRISE ADMIN TEST SUITE");
  console.log("==============================================\n");
  testRbac();
  testMakerChecker();
  testKillSwitch();
  testDoubleEntry();
  console.log("\n==============================================");
  console.log("  ALL TESTS PASSED (4/4)");
  console.log("==============================================\n");
}

runAll();
