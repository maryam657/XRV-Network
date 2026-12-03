import { prisma } from "@/lib/prisma";

export async function getOfficialBankConfig() {
  let config = await prisma.platformBankConfig.findUnique({
    where: { id: "official_bank_config" },
  });

  if (!config) {
    config = await prisma.platformBankConfig.create({
      data: { id: "official_bank_config" },
    });
  }

  return config;
}

export function formatTradeDestinations(config: Awaited<ReturnType<typeof getOfficialBankConfig>>) {
  return {
    BANK_TRANSFER: {
      enabled: config.bankEnabled,
      name: `Bank Transfer (${config.bankName})`,
      title: config.bankAccountTitle,
      number: config.bankAccountNumber,
      bank: config.bankName,
      branch: config.bankBranchName,
      note: config.bankTransferNote,
    },
    EASYPAISA: {
      enabled: config.easypaisaEnabled,
      name: "Easypaisa Mobile Account",
      title: config.easypaisaTitle,
      number: config.easypaisaNumber,
      bank: "Telenor Microfinance Bank / Easypaisa",
      note: config.easypaisaNote,
    },
    JAZZCASH: {
      enabled: config.jazzcashEnabled,
      name: "JazzCash Mobile Account",
      title: config.jazzcashTitle,
      number: config.jazzcashNumber,
      bank: "Mobilink Microfinance Bank / JazzCash",
      note: config.jazzcashNote,
    },
    DEBIT_CREDIT_CARD: {
      enabled: config.cardEnabled,
      name: config.cardProcessorName,
      title: config.cardMerchantTitle,
      number: `Merchant ID: ${config.cardMerchantId}`,
      bank: config.cardSupportedBrands,
      note: config.cardNote,
    },
  };
}

export function formatOrderPaymentInstructions(
  config: Awaited<ReturnType<typeof getOfficialBankConfig>>,
  orderNumber: string
) {
  return {
    bankTransfer: {
      bankName: config.bankName,
      accountTitle: config.bankAccountTitle,
      accountNumber: config.bankAccountNumber,
      branchName: config.bankBranchName,
      referenceCode: orderNumber,
    },
    easypaisa: {
      accountTitle: config.easypaisaTitle,
      accountNumber: config.easypaisaNumber,
      referenceCode: orderNumber,
    },
    jazzcash: {
      accountTitle: config.jazzcashTitle,
      accountNumber: config.jazzcashNumber,
      referenceCode: orderNumber,
    },
    card: {
      processorName: config.cardProcessorName,
      merchantTitle: config.cardMerchantTitle,
      merchantId: config.cardMerchantId,
      supportedCards: config.cardSupportedBrands,
      referenceCode: orderNumber,
    },
  };
}
