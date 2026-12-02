const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Enterprise Admin roles and System Settings...");

  const defaultPassword = await bcrypt.hash("AdminSecure2025!", 10);
  const userPassword = await bcrypt.hash("DemoPass123!", 10);

  // 1. Seed or update 6 discrete administrative roles
  const adminUsers = [
    {
      email: "maryamrafique211@gmail.com",
      passwordHash: userPassword,
      fullName: "Maryam Rafique (Super Admin)",
      role: "SUPER_ADMIN",
      referralCode: "SUPERADMIN01",
      isTotpEnabled: false, // will require 2FA setup or demo TOTP
    },
    {
      email: "admin@xrvnetwork.com",
      passwordHash: defaultPassword,
      fullName: "Operations Admin",
      role: "ADMIN",
      referralCode: "ADMINOPS01",
      isTotpEnabled: false,
    },
    {
      email: "finance@xrvnetwork.com",
      passwordHash: defaultPassword,
      fullName: "Farhan Finance (Treasury)",
      role: "FINANCE_ADMIN",
      referralCode: "FINANCE01",
      isTotpEnabled: false,
    },
    {
      email: "kyc@xrvnetwork.com",
      passwordHash: defaultPassword,
      fullName: "Kamran KYC (Compliance)",
      role: "KYC_REVIEWER",
      referralCode: "KYCREV01",
      isTotpEnabled: false,
    },
    {
      email: "listing@xrvnetwork.com",
      passwordHash: defaultPassword,
      fullName: "Laiba Listing (Real Estate)",
      role: "LISTING_MODERATOR",
      referralCode: "LISTMOD01",
      isTotpEnabled: false,
    },
    {
      email: "support@xrvnetwork.com",
      passwordHash: defaultPassword,
      fullName: "Sana Support (Customer Care)",
      role: "SUPPORT_AGENT",
      referralCode: "SUPPAGT01",
      isTotpEnabled: false,
    },
  ];

  for (const adminData of adminUsers) {
    const user = await prisma.user.upsert({
      where: { email: adminData.email },
      update: {
        role: adminData.role,
        fullName: adminData.fullName,
      },
      create: {
        ...adminData,
        isEmailVerified: true,
      },
    });

    // Ensure available ledger account exists
    await prisma.ledgerAccount.upsert({
      where: {
        userId_accountType_currency: {
          userId: user.id,
          accountType: "USER_AVAILABLE",
          currency: "USDT",
        },
      },
      update: {},
      create: {
        userId: user.id,
        accountType: "USER_AVAILABLE",
        currency: "USDT",
      },
    });
    console.log(`Provisioned Admin: ${adminData.email} (${adminData.role})`);
  }

  // 2. Provision Global Kill Switches
  await prisma.systemKillSwitch.upsert({
    where: { id: "global_kill_switches" },
    update: {},
    create: {
      id: "global_kill_switches",
      withdrawalsPaused: false,
      depositsPaused: false,
      tradeOrdersPaused: false,
      listingsSubmissionPaused: false,
      maintenanceMode: false,
    },
  });
  console.log("Provisioned Global Kill Switches.");

  // 3. Provision XRV Rate Configuration (1 XRV = 1.00 USDT)
  await prisma.xrvRateSetting.upsert({
    where: { id: "xrv_rate_config" },
    update: {},
    create: {
      id: "xrv_rate_config",
      rateUsdtMinor: BigInt(1000000), // 1.000000 USDT
      noticeHours: 24,
    },
  });
  console.log("Provisioned XRV Rate Configuration.");

  // 4. Provision a sample pending KYC user for review
  const kycDemoUser = await prisma.user.upsert({
    where: { email: "kyc_candidate@xrvnetwork.com" },
    update: {
      kycStatus: "PENDING",
      kycDocumentUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop",
      kycSelfieUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop",
    },
    create: {
      email: "kyc_candidate@xrvnetwork.com",
      passwordHash: userPassword,
      fullName: "Zainab Malik",
      role: "USER",
      referralCode: "ZAINAB01",
      kycStatus: "PENDING",
      kycDocumentUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop",
      kycSelfieUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop",
    },
  });
  console.log(`Provisioned sample KYC pending applicant: ${kycDemoUser.email}`);

  // 5. Provision a sample pending property for listing moderation
  const pendingProperty = await prisma.property.upsert({
    where: { slug: "islamabad-blue-area-penthouse" },
    update: {},
    create: {
      title: "Luxury Penthouse in Blue Area",
      slug: "islamabad-blue-area-penthouse",
      description: "Magnificent panoramic view of Margalla Hills with modern smart home automation.",
      category: "HOUSE_SALE",
      priceMinor: BigInt(350000000000), // 350,000 USDT
      priceDisplay: 350000.0,
      size: "4,500 Sq Ft",
      locationCity: "Islamabad",
      locationState: "Federal",
      status: "PENDING_REVIEW",
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop"
      ]),
      features: JSON.stringify(["Margalla View", "Smart Home", "Private Elevator", "4 Master Suites"]),
      bedrooms: 4,
      bathrooms: 5,
    },
  });
  console.log(`Provisioned sample Pending Listing: ${pendingProperty.title}`);

  // 6. Provision sample withdrawal requests for testing maker-checker tiers
  const testUser = await prisma.user.findFirst({ where: { email: "david@xrvnetwork.com" } });
  if (testUser) {
    // Tier 1 small withdrawal (e.g. 50 USDT)
    await prisma.withdrawalRequest.create({
      data: {
        userId: testUser.id,
        destinationAddr: "0x71C...3922 (BSC Testnet)",
        amountMinor: BigInt(50000000), // 50 USDT
        feeMinor: BigInt(1000000),
        status: "PENDING_REVIEW",
      },
    });

    // Tier 2 medium withdrawal (e.g. 1,200 USDT)
    await prisma.withdrawalRequest.create({
      data: {
        userId: testUser.id,
        destinationAddr: "0x89D...B104 (BSC Testnet)",
        amountMinor: BigInt(1200000000), // 1,200 USDT
        feeMinor: BigInt(2000000),
        status: "PENDING_REVIEW",
      },
    });

    // Tier 3 large withdrawal (e.g. 15,000 USDT)
    await prisma.withdrawalRequest.create({
      data: {
        userId: testUser.id,
        destinationAddr: "0x33A...FE89 (BSC Testnet)",
        amountMinor: BigInt(15000000000), // 15,000 USDT
        feeMinor: BigInt(15000000),
        status: "PENDING_MAKER_CHECKER",
      },
    });
    console.log("Provisioned sample Tier 1, 2, and 3 test withdrawal requests.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
