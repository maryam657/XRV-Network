import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("MODERATE_LISTINGS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { id } = params;
    const body = await req.json();
    const { status, isFeatured, price, reason } = body;

    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const data: any = {};
    if (status) data.status = status;
    if (typeof isFeatured === "boolean") data.isFeatured = isFeatured;
    if (price) {
      const p = parseFloat(price);
      data.priceDisplay = p;
      data.priceMinor = BigInt(Math.round(p * 1000000));
    }

    const updated = await prisma.property.update({
      where: { id },
      data,
    });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: status ? `LISTING_${status}` : "LISTING_UPDATED",
      targetResource: "PROPERTY",
      targetId: id,
      reason: reason || "Listing moderation review",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      beforeState: { status: existing.status, isFeatured: existing.isFeatured },
      afterState: { status: updated.status, isFeatured: updated.isFeatured },
    });

    return NextResponse.json({
      success: true,
      property: {
        ...updated,
        priceMinor: updated.priceMinor.toString(),
      },
    });
  } catch (error) {
    console.error("Property PATCH error:", error);
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const authCheck = await requireAdminPermission("MODERATE_LISTINGS");
    if (!authCheck.authorized || !authCheck.admin) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const { id } = params;
    await prisma.property.delete({ where: { id } });

    await logAdminAction({
      adminId: authCheck.admin.id,
      action: "LISTING_DELETED",
      targetResource: "PROPERTY",
      targetId: id,
      reason: "Administrative property purge",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return NextResponse.json({ success: true, message: "Property deleted" });
  } catch (error) {
    console.error("Property DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}
