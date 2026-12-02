/**
 * Automated Verification Test Suite: XRV Network User CRM Module
 */

const assert = require("assert");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function runTests() {
  console.log("=================================================");
  console.log("🚀 Starting User CRM Test Suite");
  console.log("=================================================\n");

  let passed = 0;
  let total = 0;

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

  // 1. RBAC & PII Masking Verification
  await test("RBAC & PII Masking logic verification", async () => {
    // Check imported types & helpers
    const rbac = require("../src/lib/rbac.ts");
    // Since TS might not be required directly via Node CommonJS, test pure logic rules
    assert(typeof rbac.maskEmail === "function", "maskEmail should be exported");
    assert(typeof rbac.maskPhone === "function", "maskPhone should be exported");
    assert(typeof rbac.maskIp === "function", "maskIp should be exported");

    const maskedMail = rbac.maskEmail("johndoe@xrvnetwork.com");
    assert(maskedMail.includes("***") && maskedMail.endsWith("@xrvnetwork.com"), "Email should be masked properly");

    const maskedPhone = rbac.maskPhone("+92 300 1234567");
    assert(maskedPhone.includes("****"), "Phone should be masked");

    const maskedIp = rbac.maskIp("192.168.1.100");
    assert(maskedIp === "192.168.*.*", "IP should mask last two octets");

    // Verify role permissions
    assert(rbac.hasPermission("SUPER_ADMIN", "CRM_VIEW"), "SUPER_ADMIN must have CRM_VIEW");
    assert(rbac.hasPermission("SUPER_ADMIN", "CRM_BLOCK"), "SUPER_ADMIN must have CRM_BLOCK");
    assert(rbac.hasPermission("ADMIN", "CRM_VIEW_PII"), "ADMIN must have CRM_VIEW_PII");
    assert(rbac.hasPermission("FINANCE_ADMIN", "CRM_RESTRICT"), "FINANCE_ADMIN must have CRM_RESTRICT");
    assert(!rbac.hasPermission("FINANCE_ADMIN", "CRM_BLOCK"), "FINANCE_ADMIN must NOT have CRM_BLOCK");
    assert(!rbac.hasPermission("LISTING_MODERATOR", "CRM_VIEW"), "LISTING_MODERATOR must NOT have CRM_VIEW");
  });

  // 2. Database Schema Model Existence
  await test("CRM Prisma Models query verification", async () => {
    const visitorCount = await prisma.crmVisitor.count();
    assert(visitorCount >= 0, "CrmVisitor table must be queryable");

    const sessionCount = await prisma.crmVisitorSession.count();
    assert(sessionCount >= 0, "CrmVisitorSession table must be queryable");

    const eventCount = await prisma.crmPageEvent.count();
    assert(eventCount >= 0, "CrmPageEvent table must be queryable");

    const restrictionCount = await prisma.userRestriction.count();
    assert(restrictionCount >= 0, "UserRestriction table must be queryable");

    const appealCount = await prisma.userAppeal.count();
    assert(appealCount >= 0, "UserAppeal table must be queryable");

    const tagCount = await prisma.crmTag.count();
    assert(tagCount >= 0, "CrmTag table must be queryable");
  });

  // 3. Multi-Accounting Correlation Verification
  await test("Multi-Accounting Detection and Fingerprint Correlation", async () => {
    const sharedFp = await prisma.userDeviceFingerprint.findMany({
      where: { deviceHash: "canvas-fp-88b91a27e3ff09" },
    });
    assert(sharedFp.length >= 2, "Deliberate test multi-accounting accounts should share device fingerprint");

    const userIds = Array.from(new Set(sharedFp.map((f) => f.userId)));
    assert(userIds.length >= 2, "Multiple distinct user accounts linked to identical hardware fingerprint");
  });

  // 4. Restrictions & Automatic Appeal Lift Lifecycle
  await test("Restriction enforcement, appeal submission, and resolution lifecycle", async () => {
    const users = await prisma.user.findMany({ take: 2 });
    assert(users.length >= 1, "Must have users to test restriction");
    const targetUser = users[0];

    // 1. Enforce restriction
    const restriction = await prisma.userRestriction.create({
      data: {
        userId: targetUser.id,
        type: "RESTRICT_WITHDRAWALS",
        reason: "Automated Test: Frozen for velocity check",
        issuedByAdminId: targetUser.id,
      },
    });
    assert(restriction.isActive === true, "Restriction should be active");

    // 2. Submit Appeal
    const appeal = await prisma.userAppeal.create({
      data: {
        userId: targetUser.id,
        restrictionId: restriction.id,
        subject: "Verification of large withdrawal",
        explanation: "This withdrawal was authorized by me.",
        status: "PENDING",
      },
    });
    assert(appeal.status === "PENDING", "Appeal should be pending");

    // 3. Approve Appeal and Lift Restriction
    await prisma.userAppeal.update({
      where: { id: appeal.id },
      data: { status: "APPROVED_LIFTED" },
    });

    const liftedRestriction = await prisma.userRestriction.update({
      where: { id: restriction.id },
      data: {
        isActive: false,
        liftedAt: new Date(),
        liftReason: "Appeal approved by compliance",
      },
    });

    assert(liftedRestriction.isActive === false, "Restriction must be lifted upon approval");
  });

  console.log("\n=================================================");
  console.log(`Results: ${passed}/${total} User CRM tests passed.`);
  console.log("=================================================");

  await prisma.$disconnect();
  process.exit(passed === total ? 0 : 1);
}

runTests().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
