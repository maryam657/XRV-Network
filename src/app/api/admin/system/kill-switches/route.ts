import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function GET() {
  try {
    const authCheck = await requireAdminPermission("GLOBAL_KILL_SWITCH");
    if (!authCheck.authorized) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const killSwitches = await prisma.systemKillSwitch.upsert({
      where: { id: "global_kill_switches" },
      update: {},
      create: {
        id: "global_kill_switches",
        withdrawalsPaused: false,
        depositsPaused: false,
        tradeOrdersPaused: false,
        maintenanceMode: false,
      },
    });

    return NextResponse.json({ killSwitches });
  } catch (error) {
    console.error("Kill switches GET error:", error);
    return NextResponse.json({ error: "Failed to fetch kill switch state" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const authCheck = await requireAdminPermission("GLOBAL_KILL_SWITCH");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const body = await req.json();
    const { key, value, reason } = body;

    if (!key || typeof value !== "boolean" || !reason) {
      return NextResponse.json(
        { error: "Kill switch key, boolean value, and justification reason are required" },
        { status: 400 }
      );
    }

    const validKeys = [
      "withdrawalsPaused",
      "depositsPaused",
      "tradeOrdersPaused",
      "listingsSubmissionPaused",
      "maintenanceMode",
    ];

    if (!validKeys.includes(key)) {
      return NextResponse.json({ error: "Invalid kill switch parameter" }, { status: 400 });
    }

    const current = await prisma.systemKillSwitch.findUnique({
      where: { id: "global_kill_switches" },
    });

    const updated = await prisma.systemKillSwitch.update({
      where: { id: "global_kill_switches" },
      data: {
        [key]: value,
        updatedByAdminId: authCheck.admin.id,
      },
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: value ? `KILL_SWITCH_ENGAGED_${key.toUpperCase()}` : `KILL_SWITCH_DISENGAGED_${key.toUpperCase()}`,
      targetResource: "SYSTEM_KILL_SWITCH",
      targetId: "global_kill_switches",
      reason,
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { [key]: (current as any)?.[key] },
      afterState: { [key]: value },
    });

    return NextResponse.json({
      success: true,
      message: `Emergency Kill Switch '${key}' ${value ? "ENGAGED" : "DISENGAGED"}.`,
      killSwitches: updated,
    });
  } catch (error) {
    console.error("Kill switch PATCH error:", error);
    return NextResponse.json({ error: "Failed to update kill switch" }, { status: 500 });
  }
}
