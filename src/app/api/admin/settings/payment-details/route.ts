import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";
import { getOfficialBankConfig } from "@/lib/bank-config";

export async function GET() {
  try {
    const authCheck = await requireAdminPermission("MANAGE_SETTINGS");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const config = await getOfficialBankConfig();
    return NextResponse.json({ success: true, config });
  } catch (error) {
    console.error("Admin payment details GET error:", error);
    return NextResponse.json({ error: "Failed to load bank configuration" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const authCheck = await requireAdminPermission("MANAGE_SETTINGS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const body = await req.json();
    const before = await getOfficialBankConfig();

    const clean = (v: unknown, fallback: string) =>
      typeof v === "string" && v.trim().length > 0 ? v.trim() : fallback;

    const updated = await prisma.platformBankConfig.upsert({
      where: { id: "official_bank_config" },
      create: {
        id: "official_bank_config",
        bankEnabled: typeof body.bankEnabled === "boolean" ? body.bankEnabled : before.bankEnabled,
        bankName: clean(body.bankName, before.bankName),
        bankAccountTitle: clean(body.bankAccountTitle, before.bankAccountTitle),
        bankAccountNumber: clean(body.bankAccountNumber, before.bankAccountNumber),
        bankBranchName: clean(body.bankBranchName, before.bankBranchName),
        bankTransferNote: clean(body.bankTransferNote, before.bankTransferNote),
        easypaisaEnabled: typeof body.easypaisaEnabled === "boolean" ? body.easypaisaEnabled : before.easypaisaEnabled,
        easypaisaTitle: clean(body.easypaisaTitle, before.easypaisaTitle),
        easypaisaNumber: clean(body.easypaisaNumber, before.easypaisaNumber),
        easypaisaNote: clean(body.easypaisaNote, before.easypaisaNote),
        jazzcashEnabled: typeof body.jazzcashEnabled === "boolean" ? body.jazzcashEnabled : before.jazzcashEnabled,
        jazzcashTitle: clean(body.jazzcashTitle, before.jazzcashTitle),
        jazzcashNumber: clean(body.jazzcashNumber, before.jazzcashNumber),
        jazzcashNote: clean(body.jazzcashNote, before.jazzcashNote),
        cardEnabled: typeof body.cardEnabled === "boolean" ? body.cardEnabled : before.cardEnabled,
        cardProcessorName: clean(body.cardProcessorName, before.cardProcessorName),
        cardMerchantTitle: clean(body.cardMerchantTitle, before.cardMerchantTitle),
        cardMerchantId: clean(body.cardMerchantId, before.cardMerchantId),
        cardSupportedBrands: clean(body.cardSupportedBrands, before.cardSupportedBrands),
        cardNote: clean(body.cardNote, before.cardNote),
        updatedByAdminId: authCheck.admin.id,
      },
      update: {
        bankEnabled: typeof body.bankEnabled === "boolean" ? body.bankEnabled : before.bankEnabled,
        bankName: clean(body.bankName, before.bankName),
        bankAccountTitle: clean(body.bankAccountTitle, before.bankAccountTitle),
        bankAccountNumber: clean(body.bankAccountNumber, before.bankAccountNumber),
        bankBranchName: clean(body.bankBranchName, before.bankBranchName),
        bankTransferNote: clean(body.bankTransferNote, before.bankTransferNote),
        easypaisaEnabled: typeof body.easypaisaEnabled === "boolean" ? body.easypaisaEnabled : before.easypaisaEnabled,
        easypaisaTitle: clean(body.easypaisaTitle, before.easypaisaTitle),
        easypaisaNumber: clean(body.easypaisaNumber, before.easypaisaNumber),
        easypaisaNote: clean(body.easypaisaNote, before.easypaisaNote),
        jazzcashEnabled: typeof body.jazzcashEnabled === "boolean" ? body.jazzcashEnabled : before.jazzcashEnabled,
        jazzcashTitle: clean(body.jazzcashTitle, before.jazzcashTitle),
        jazzcashNumber: clean(body.jazzcashNumber, before.jazzcashNumber),
        jazzcashNote: clean(body.jazzcashNote, before.jazzcashNote),
        cardEnabled: typeof body.cardEnabled === "boolean" ? body.cardEnabled : before.cardEnabled,
        cardProcessorName: clean(body.cardProcessorName, before.cardProcessorName),
        cardMerchantTitle: clean(body.cardMerchantTitle, before.cardMerchantTitle),
        cardMerchantId: clean(body.cardMerchantId, before.cardMerchantId),
        cardSupportedBrands: clean(body.cardSupportedBrands, before.cardSupportedBrands),
        cardNote: clean(body.cardNote, before.cardNote),
        updatedByAdminId: authCheck.admin.id,
      },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "UPDATE_OFFICIAL_BANK_DETAILS",
      targetResource: "SETTINGS",
      targetId: "official_bank_config",
      reason: body.reason || "Updated official platform bank / wallet receiving details",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: before,
      afterState: updated,
    });

    return NextResponse.json({
      success: true,
      message: "Official Bank, Easypaisa, JazzCash & Card details saved live!",
      config: updated,
    });
  } catch (error) {
    console.error("Admin payment details PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to save official bank details" },
      { status: 500 }
    );
  }
}
