const { PrismaClient } = require("@prisma/client");
const assert = require("assert");

const prisma = new PrismaClient();

async function runTests() {
  console.log("🚀 Testing Admin User Profit Percentage Configuration...");

  // 1. Ensure initial record exists
  let setting = await prisma.tradeSetting.upsert({
    where: { id: "global_trade_settings" },
    create: {
      id: "global_trade_settings",
      userProfitPercentage: 1.5,
      profitDistributionActive: true,
      profitNotes: "Default 1.5% daily profit",
    },
    update: {},
  });

  console.log(`✅ Base user profit percentage: ${setting.userProfitPercentage}%`);
  assert(typeof setting.userProfitPercentage === "number");

  // 2. Test updating profit percentage
  const newRate = 2.75;
  const updated = await prisma.tradeSetting.update({
    where: { id: "global_trade_settings" },
    data: {
      userProfitPercentage: newRate,
      profitDistributionActive: true,
      profitNotes: "Promotional booster rate applied by Super Admin",
    },
  });

  assert.strictEqual(updated.userProfitPercentage, 2.75);
  console.log(`✅ Updated user profit percentage to: ${updated.userProfitPercentage}%`);

  // 3. Test Audit Log creation
  // Find an admin user for the audit relation
  const admin = await prisma.user.findFirst({
    where: { role: { in: ["ADMIN", "SUPER_ADMIN"] } },
  });
  assert(admin, "Admin user must exist");

  const audit = await prisma.adminAuditLog.create({
    data: {
      action: "UPDATE_USER_PROFIT_PERCENTAGE",
      adminId: admin.id,
      targetResource: "SETTINGS",
      targetId: "global_trade_settings",
      reason: "Q4 Seasonal Boost",
      beforeState: JSON.stringify({ userProfitPercentage: 1.5 }),
      afterState: JSON.stringify({ userProfitPercentage: 2.75 }),
    },
  });

  assert(audit.id);
  console.log(`✅ Audit log created for profit rate change: ${audit.action} (Log ID: ${audit.id})`);

  // 4. Verify distribution can be toggled
  const paused = await prisma.tradeSetting.update({
    where: { id: "global_trade_settings" },
    data: {
      profitDistributionActive: false,
    },
  });
  assert.strictEqual(paused.profitDistributionActive, false);
  console.log(`✅ Profit distribution toggle verified: Active = ${paused.profitDistributionActive}`);

  // 5. Reset back to healthy active state at 1.5%
  await prisma.tradeSetting.update({
    where: { id: "global_trade_settings" },
    data: {
      userProfitPercentage: 1.5,
      profitDistributionActive: true,
      profitNotes: "Standard daily profit percentage",
    },
  });
  console.log("✅ Reset to clean baseline 1.5% active state.");

  console.log("\n🎉 ALL ADMIN PROFIT PERCENTAGE TESTS PASSED SUCCESSFULLY!\n");
  await prisma.$disconnect();
}

runTests().catch((err) => {
  console.error("❌ Test failed:", err);
  prisma.$disconnect();
  process.exit(1);
});
