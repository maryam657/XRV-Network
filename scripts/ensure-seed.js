/**
 * Idempotent Baseline Production Seeder.
 * Safe to run on every cloud deploy — NEVER deletes existing users or data.
 * Only initializes missing singleton configs, initial Admin account, and starter catalog if empty.
 */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const dbUrl = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
const prisma = new PrismaClient(
  dbUrl ? { datasources: { db: { url: dbUrl } } } : undefined
);

async function main() {
  // 1. Ensure singleton platform settings exist
  await prisma.tradeSetting.upsert({
    where: { id: "global_trade_settings" },
    create: { id: "global_trade_settings" },
    update: {},
  });

  await prisma.platformBankConfig.upsert({
    where: { id: "official_bank_config" },
    create: { id: "official_bank_config" },
    update: {},
  });

  await prisma.systemKillSwitch.upsert({
    where: { id: "global_kill_switches" },
    create: { id: "global_kill_switches" },
    update: {},
  });

  await prisma.xrvRateSetting.upsert({
    where: { id: "xrv_rate_config" },
    create: { id: "xrv_rate_config" },
    update: {},
  });

  // 2. Ensure at least one Admin account exists (without colliding on referralCode)
  const adminEmail = (process.env.ADMIN_DEFAULT_EMAIL || "admin@xrvnetwork.com")
    .trim()
    .toLowerCase();
  const adminPass = process.env.ADMIN_DEFAULT_PASSWORD || "AdminSecure2025!";

  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    let refCode = "XRVADMIN";
    const existingRef = await prisma.user.findUnique({
      where: { referralCode: refCode },
    });
    if (existingRef) {
      refCode = `XRVADM${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const hash = await bcrypt.hash(adminPass, 12);
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: hash,
        fullName: "XRV Executive Admin",
        role: "SUPER_ADMIN",
        referralCode: refCode,
        kycStatus: "APPROVED",
        isEmailVerified: true,
        country: "Global",
      },
    });
    console.log(`[ensure-seed] Created initial SUPER_ADMIN account: ${adminEmail} (${refCode})`);
  } else if (process.env.ADMIN_DEFAULT_PASSWORD) {
    // Ensure role is at least SUPER_ADMIN if configured via ADMIN_DEFAULT_EMAIL
    if (!["ADMIN", "SUPER_ADMIN"].includes(admin.role)) {
      admin = await prisma.user.update({
        where: { id: admin.id },
        data: { role: "SUPER_ADMIN" },
      });
    }
  }

  // 3. Ensure featured real estate listings exist if empty
  const propertyCount = await prisma.property.count();
  if (propertyCount === 0) {
    await prisma.property.createMany({
      data: [
        {
          title: "Aura Heights Luxury Penthouse",
          slug: "aura-heights-luxury-penthouse",
          description:
            "Ultra-modern 4-bedroom panoramic sky penthouse with marble flooring, smart security, and panoramic city terrace.",
          category: "HOUSE_SALE",
          priceDisplay: 185000,
          priceMinor: BigInt(185000000000),
          size: "4,850 sq ft",
          locationCity: "Islamabad",
          locationState: "ICT",
          locationCountry: "Pakistan",
          bedrooms: 4,
          bathrooms: 5,
          status: "APPROVED",
          isFeatured: true,
          ownerId: admin.id,
          images: JSON.stringify([
            "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
          ]),
          features: JSON.stringify(["Smart Home", "Escrow Protected", "Verified Deed", "24/7 Security"]),
        },
        {
          title: "Emerald Boulevard Commercial Plot",
          slug: "emerald-boulevard-commercial-plot",
          description:
            "Prime corner commercial plot located on the main boulevard, ideal for retail plaza or corporate headquarters.",
          category: "COMMERCIAL_PLOT",
          priceDisplay: 95000,
          priceMinor: BigInt(95000000000),
          size: "8 Marla Commercial",
          locationCity: "Lahore",
          locationState: "Punjab",
          locationCountry: "Pakistan",
          bedrooms: 0,
          bathrooms: 0,
          status: "APPROVED",
          isFeatured: true,
          ownerId: admin.id,
          images: JSON.stringify([
            "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
          ]),
          features: JSON.stringify(["Main Boulevard", "Possession Ready", "Verified Title"]),
        },
        {
          title: "Horizon View Residential Villa",
          slug: "horizon-view-residential-villa",
          description:
            "Designer 1-Kanal modern residence featuring landscaped courtyard, solar power system, and gated community access.",
          category: "RESIDENTIAL_PLOT",
          priceDisplay: 120000,
          priceMinor: BigInt(120000000000),
          size: "1 Kanal",
          locationCity: "Karachi",
          locationState: "Sindh",
          locationCountry: "Pakistan",
          bedrooms: 5,
          bathrooms: 6,
          status: "APPROVED",
          isFeatured: true,
          ownerId: admin.id,
          images: JSON.stringify([
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
          ]),
          features: JSON.stringify(["Gated Community", "Solar Ready", "Escrow Verified"]),
        },
      ],
    });
    console.log("[ensure-seed] Seeded starter featured properties.");
  }

  // 4. Ensure starter FAQs exist if empty
  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    await prisma.faq.createMany({
      data: [
        {
          category: "Wallet & Ledger",
          question: "How do USDT deposits and XRV tokens work?",
          answer:
            "Users can fund their wallet via verified payment channels or BEP-20 USDT. Balances are tracked using an auditable double-entry ledger.",
          order: 1,
          isPublished: true,
        },
        {
          category: "Real Estate",
          question: "How are property listings verified?",
          answer:
            "Every listing undergoes administrative moderation and title verification before appearing on the marketplace.",
          order: 2,
          isPublished: true,
        },
        {
          category: "Security",
          question: "How is my account protected?",
          answer:
            "Passwords are encrypted with bcrypt, sessions use HttpOnly Secure cookies, and Two-Factor Authentication (2FA) is supported.",
          order: 3,
          isPublished: true,
        },
      ],
    });
    console.log("[ensure-seed] Seeded starter FAQs.");
  }

  console.log("[ensure-seed] Baseline database check complete.");
}

main()
  .catch((err) => {
    console.error("[ensure-seed] Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
