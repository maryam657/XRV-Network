const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Trade Settings and Mock P2P Liquidity Merchants...');

  // 1. Trade settings
  await prisma.tradeSetting.upsert({
    where: { id: 'global_trade_settings' },
    update: {
      usdtPkrRate: 280.0,
      usdtUsdRate: 1.0,
      usdtEurRate: 0.92,
      minBuyUsdtMinor: BigInt(10000000),      // 10 USDT
      maxBuyUsdtMinor: BigInt(50000000000),   // 50,000 USDT
      minSellUsdtMinor: BigInt(10000000),     // 10 USDT
      maxSellUsdtMinor: BigInt(25000000000),  // 25,000 USDT
      feePercentage: 0.5,
      isTradingEnabled: true,
    },
    create: {
      id: 'global_trade_settings',
      usdtPkrRate: 280.0,
      usdtUsdRate: 1.0,
      usdtEurRate: 0.92,
      minBuyUsdtMinor: BigInt(10000000),
      maxBuyUsdtMinor: BigInt(50000000000),
      minSellUsdtMinor: BigInt(10000000),
      maxSellUsdtMinor: BigInt(25000000000),
      feePercentage: 0.5,
      isTradingEnabled: true,
    },
  });

  // 2. Mock Merchants
  await prisma.tradeMerchant.deleteMany();
  await prisma.tradeMerchant.createMany({
    data: [
      {
        name: 'Apex Capital Exchange',
        completionRate: 99.8,
        totalOrders: 3820,
        minLimitMinor: BigInt(2800000000),    // 10,000 PKR
        maxLimitMinor: BigInt(280000000000),  // 1,000,000 PKR
        channels: JSON.stringify(['BANK_TRANSFER', 'EASYPAISA', 'JAZZCASH']),
        fiatRateBuy: 280.0,
        fiatRateSell: 279.5,
        isActive: true,
      },
      {
        name: 'PakPay Instant Liquidity',
        completionRate: 99.1,
        totalOrders: 1940,
        minLimitMinor: BigInt(1400000000),    // 5,000 PKR
        maxLimitMinor: BigInt(140000000000),  // 500,000 PKR
        channels: JSON.stringify(['EASYPAISA', 'JAZZCASH']),
        fiatRateBuy: 280.25,
        fiatRateSell: 279.2,
        isActive: true,
      },
      {
        name: 'Crescent Premier Desk',
        completionRate: 100.0,
        totalOrders: 820,
        minLimitMinor: BigInt(14000000000),   // 50,000 PKR
        maxLimitMinor: BigInt(560000000000),  // 2,000,000 PKR
        channels: JSON.stringify(['BANK_TRANSFER']),
        fiatRateBuy: 279.8,
        fiatRateSell: 280.1,
        isActive: true,
      },
    ],
  });

  // 3. Sample Payout Account for Alex and David
  const alex = await prisma.user.findUnique({ where: { email: 'alex@xrvnetwork.com' } });
  if (alex) {
    await prisma.payoutAccount.deleteMany({ where: { userId: alex.id } });
    await prisma.payoutAccount.create({
      data: {
        userId: alex.id,
        channel: 'BANK_TRANSFER',
        accountTitle: 'Alex Vance',
        accountNumber: 'PK36ALFH0001002003004005',
        bankName: 'Bank Alfalah Premier',
        isDefault: true,
      },
    });
    await prisma.payoutAccount.create({
      data: {
        userId: alex.id,
        channel: 'EASYPAISA',
        accountTitle: 'Alex Vance Mobile',
        accountNumber: '03001234567',
        bankName: 'Easypaisa Telenor Bank',
        isDefault: false,
      },
    });
  }

  console.log('Trade settings & merchants seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding trade:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
