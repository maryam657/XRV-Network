const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Phase 2 Production Database...');
  
  await prisma.activityLog.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.propertyInquiry.deleteMany();
  await prisma.affiliateCommission.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.property.deleteMany();
  await prisma.ledgerEntry.deleteMany();
  await prisma.ledgerTransaction.deleteMany();
  await prisma.ledgerAccount.deleteMany();
  await prisma.depositRecord.deleteMany();
  await prisma.withdrawalRequest.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.faq.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const adminHash = await bcrypt.hash('AdminSecure2025!', salt);
  const demoHash = await bcrypt.hash('DemoPass123!', salt);

  console.log('Creating users with roles (Admin, Seller/Agent, Affiliate, Buyer)...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@xrvnetwork.com',
      passwordHash: adminHash,
      fullName: 'Executive Administrator',
      role: 'ADMIN',
      referralCode: 'XRVADMIN',
      kycStatus: 'APPROVED',
      isEmailVerified: true,
      country: 'United Kingdom',
      phone: '+44 7700 900123',
    },
  });

  const alex = await prisma.user.create({
    data: {
      email: 'alex@xrvnetwork.com',
      passwordHash: demoHash,
      fullName: 'Alex Vance (Property Broker)',
      role: 'SELLER_AGENT',
      referralCode: 'XRVALEX7',
      referredById: admin.id,
      kycStatus: 'APPROVED',
      isEmailVerified: true,
      country: 'United States',
      phone: '+1 555 019283',
    },
  });

  const sarah = await prisma.user.create({
    data: {
      email: 'sarah@xrvnetwork.com',
      passwordHash: demoHash,
      fullName: 'Sarah Chen (Certified Partner)',
      role: 'AFFILIATE',
      referralCode: 'XRVSARAH9',
      referredById: alex.id,
      kycStatus: 'APPROVED',
      isEmailVerified: true,
      country: 'Singapore',
      phone: '+65 9123 4567',
    },
  });

  const david = await prisma.user.create({
    data: {
      email: 'david@xrvnetwork.com',
      passwordHash: demoHash,
      fullName: 'David Sterling (Real Estate Buyer)',
      role: 'USER',
      referralCode: 'XRVDAVID3',
      referredById: sarah.id, // Direct referrer is Sarah
      kycStatus: 'APPROVED',
      isEmailVerified: true,
      country: 'Canada',
      phone: '+1 416 555 0198',
    },
  });

  console.log('Provisioning double-entry ledger accounts...');
  // Helper to create accounts
  const createAccount = async (userId, accountType) => {
    return prisma.ledgerAccount.create({
      data: {
        userId,
        accountType,
        currency: 'USDT',
      },
    });
  };

  const adminPlatformFeeAcc = await createAccount(admin.id, 'PLATFORM_FEES');
  const davidAvailableAcc = await createAccount(david.id, 'USER_AVAILABLE');
  const davidEscrowAcc = await createAccount(david.id, 'USER_LOCKED_ESCROW');
  const alexAvailableAcc = await createAccount(alex.id, 'USER_AVAILABLE');
  const sarahAffiliateAcc = await createAccount(sarah.id, 'AFFILIATE_PAYABLE');

  console.log('Seeding real estate catalog...');
  const propertiesData = [
    {
      title: 'Aura Heights Luxury Penthouse',
      slug: 'aura-heights-luxury-penthouse',
      description: 'Ultra-modern 4-bedroom panoramic sky penthouse overlooking the financial district. Italian marble flooring, soundproof glass, and private terrace.',
      category: 'HOUSE_SALE',
      priceDisplay: 1850000,
      priceMinor: BigInt(1850000000000), // 6 decimal minor units: 1,850,000 * 10^6
      size: '4,850 sq ft',
      locationCity: 'Dubai',
      locationState: 'Dubai Marina',
      locationCountry: 'United Arab Emirates',
      address: 'Sky Tower 4, Al Marsa Boulevard',
      bedrooms: 4,
      bathrooms: 5,
      status: 'APPROVED',
      isFeatured: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      ]),
      features: JSON.stringify(['Private Infinity Pool', 'Smart Home Automation', 'Valet & Concierge', 'Clean Title Deed']),
      ownerId: alex.id,
    },
    {
      title: 'Solaria Prime Commercial Plot',
      slug: 'solaria-prime-commercial-plot',
      description: 'Zoned for multi-story mixed-use commercial development or tech headquarters. Direct arterial expressway access.',
      category: 'COMMERCIAL_PLOT',
      priceDisplay: 2400000,
      priceMinor: BigInt(2400000000000),
      size: '22,500 sq ft',
      locationCity: 'Austin',
      locationState: 'Texas',
      locationCountry: 'United States',
      address: 'Lot 14B, Silicon Avenue Extension',
      bedrooms: 0,
      bathrooms: 0,
      status: 'APPROVED',
      isFeatured: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      ]),
      features: JSON.stringify(['Commercial Zoning Approved', 'Dual Road Frontage', 'Immediate Utility Hookups']),
      ownerId: alex.id,
    },
    {
      title: 'Greenfield Eco Residential Plot',
      slug: 'greenfield-eco-residential-plot',
      description: 'Gated master-planned residential parcel with ready utilities, solar-ready power, and nature vistas.',
      category: 'RESIDENTIAL_PLOT',
      priceDisplay: 380000,
      priceMinor: BigInt(380000000000),
      size: '8,200 sq ft',
      locationCity: 'Melbourne',
      locationState: 'Victoria',
      locationCountry: 'Australia',
      address: 'Plot 77, Whispering Pines Crescent',
      bedrooms: 0,
      bathrooms: 0,
      status: 'APPROVED',
      isFeatured: false,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      ]),
      features: JSON.stringify(['Gated Reserve', 'Underground Cabling', 'Approved Survey Plan']),
      ownerId: alex.id,
    },
    {
      title: 'The Vertex Executive Residence',
      slug: 'the-vertex-executive-residence',
      description: 'Designer architectural villa available for annual executive lease. Complete with heated plunge pool and private cinema.',
      category: 'HOUSE_RENT',
      priceDisplay: 8500,
      priceMinor: BigInt(8500000000),
      size: '3,600 sq ft',
      locationCity: 'London',
      locationState: 'England',
      locationCountry: 'United Kingdom',
      address: '12 Kensington Quay, London SW1',
      bedrooms: 3,
      bathrooms: 4,
      status: 'APPROVED',
      isFeatured: true,
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
      ]),
      features: JSON.stringify(['Fully Designer Furnished', 'Heated Plunge Pool', 'High-Speed Fiber']),
      ownerId: alex.id,
    },
  ];

  const createdProps = [];
  for (const prop of propertiesData) {
    const p = await prisma.property.create({ data: prop });
    createdProps.push(p);
  }

  console.log('Seeding a sample completed deal with audit trail and single-level affiliate commission...');
  // Deal between David (buyer) and Alex (seller) for Greenfield Eco Residential Plot
  const sampleProp = createdProps[2]; // Greenfield Eco Plot ($380,000)
  const agreedPriceMinor = sampleProp.priceMinor; // 380000 * 10^6
  const platformFeeMinor = BigInt(7600000000); // 2% fee = $7,600 * 10^6

  const deal = await prisma.deal.create({
    data: {
      dealNumber: 'XRV-DEAL-2026-001',
      propertyId: sampleProp.id,
      buyerId: david.id,
      sellerId: alex.id,
      agreedPriceMinor: agreedPriceMinor,
      platformFeeMinor: platformFeeMinor,
      status: 'DEAL_COMPLETED',
      escrowTxHash: '0x8f7d9a12c4b5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1',
    },
  });

  // Since Sarah is David's direct referrer, she earns a single-level sales commission (e.g. 10% of platform fee = $760)
  const affiliateCommissionMinor = BigInt(760000000); // $760.00
  await prisma.affiliateCommission.create({
    data: {
      affiliateId: sarah.id,
      sourceUserId: david.id,
      dealId: deal.id,
      dealValueMinor: agreedPriceMinor,
      commissionRate: 0.10, // 10% of platform fee
      commissionMinor: affiliateCommissionMinor,
      isPaid: true,
    },
  });

  // Record balanced ledger transactions for initial deposit and deal execution
  const depositTx = await prisma.ledgerTransaction.create({
    data: {
      idempotencyKey: 'tx-dep-david-001',
      description: 'Confirmed Testnet USDT Deposit via BSC Listener',
      referenceType: 'DEPOSIT',
      referenceId: 'dep-001',
      entries: {
        create: [
          {
            accountId: davidAvailableAcc.id,
            direction: 'CREDIT',
            amountMinor: BigInt(400000000000), // $400,000.00
          },
        ],
      },
    },
  });

  const dealTx = await prisma.ledgerTransaction.create({
    data: {
      idempotencyKey: `tx-deal-${deal.id}`,
      description: `Settlement for Deal #${deal.dealNumber}`,
      referenceType: 'DEAL_PAYOUT',
      referenceId: deal.id,
      entries: {
        create: [
          // Buyer debited
          {
            accountId: davidAvailableAcc.id,
            direction: 'DEBIT',
            amountMinor: agreedPriceMinor + platformFeeMinor,
          },
          // Seller credited
          {
            accountId: alexAvailableAcc.id,
            direction: 'CREDIT',
            amountMinor: agreedPriceMinor,
          },
          // Platform fee credited
          {
            accountId: adminPlatformFeeAcc.id,
            direction: 'CREDIT',
            amountMinor: platformFeeMinor - affiliateCommissionMinor,
          },
          // Direct Affiliate credited strictly from completed deal!
          {
            accountId: sarahAffiliateAcc.id,
            direction: 'CREDIT',
            amountMinor: affiliateCommissionMinor,
          },
        ],
      },
    },
  });

  console.log('Seeding FAQs (compliant knowledge base)...');
  const faqs = [
    {
      category: 'Sales Affiliate',
      question: 'How does the affiliate program calculate commissions?',
      answer: 'Affiliate commissions are paid strictly on verified, completed real estate transactions (sales or rentals) and platform service fees. There is zero commission for user recruitment, signups, or deposits.',
      order: 1,
    },
    {
      category: 'Sales Affiliate',
      question: 'Is this a multi-level marketing (MLM) program?',
      answer: 'No. XRV Network operates an exclusive single-level affiliate model. You only earn from users you directly introduce when they successfully complete a real property deal.',
      order: 2,
    },
    {
      category: 'Wallet & Ledger',
      question: 'How does the internal ledger work?',
      answer: 'Our platform utilizes a double-entry financial ledger where every credit corresponds to a debit. All balances are verified with row-level locks and minor-unit precision.',
      order: 3,
    },
    {
      category: 'Real Estate',
      question: 'How are deals secured in escrow?',
      answer: 'Property offers are protected by our PropertyEscrow smart contract and internal ledger locks. Funds are held securely until contractual due diligence conditions are confirmed by both parties.',
      order: 4,
    },
  ];

  for (const faq of faqs) {
    await prisma.faq.create({ data: faq });
  }

  console.log('Seeding Announcements...');
  await prisma.announcement.create({
    data: {
      title: 'XRV Network Production Architecture Live',
      content: 'Experience our verified real estate deal tracking, double-entry crypto ledger, and sales-based affiliate system on BSC Testnet.',
      badge: 'Release',
      link: '/real-estate',
    },
  });

  console.log('Phase 2 Database Seed Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
