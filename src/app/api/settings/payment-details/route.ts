import { NextResponse } from "next/server";
import { getOfficialBankConfig, formatTradeDestinations } from "@/lib/bank-config";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const config = await getOfficialBankConfig();
    return NextResponse.json({
      success: true,
      destinations: formatTradeDestinations(config),
      updatedAt: config.updatedAt,
    });
  } catch (error) {
    console.error("Public payment details GET error:", error);
    return NextResponse.json(
      { error: "Failed to load official payment details" },
      { status: 500 }
    );
  }
}
