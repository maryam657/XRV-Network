import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const tags = await prisma.crmTag.findMany({
      orderBy: { name: "asc" },
    });

    const segments = await prisma.crmSegment.findMany({
      orderBy: { createdAt: "desc" },
    });

    // Provide default tags if freshly initialized
    if (tags.length === 0) {
      const defaultTags = [
        { name: "VIP Trader", color: "purple", description: "High volume tier participant (> 5,000 USDT)" },
        { name: "High Risk", color: "red", description: "Flagged by risk engine for review" },
        { name: "Affiliate Leader", color: "blue", description: "Top-performing sales affiliate partner" },
        { name: "Dormant", color: "yellow", description: "No activity in the last 60 days" },
        { name: "Staff / Internal", color: "emerald", description: "XRV Network employee or moderator" },
      ];
      for (const t of defaultTags) {
        await prisma.crmTag.create({ data: t }).catch(() => null);
      }
    }

    const allTags = await prisma.crmTag.findMany({ orderBy: { name: "asc" } });

    // Seed default segments if empty
    if (segments.length === 0) {
      const defaultSegments = [
        {
          name: "Whale Traders (> 10,000 USDT)",
          description: "Users with combined buy/sell volume exceeding 10,000 USDT",
          filterCriteria: JSON.stringify({ minVolume: 10000 }),
          createdByAdminId: auth.admin.id,
        },
        {
          name: "KYC Verified Non-Traders",
          description: "Users who completed KYC verification but placed 0 trades",
          filterCriteria: JSON.stringify({ kycStatus: "APPROVED", maxTrades: 0 }),
          createdByAdminId: auth.admin.id,
        },
        {
          name: "Dormant Accounts (> 60 Days)",
          description: "Users with no platform interactions in over 60 days",
          filterCriteria: JSON.stringify({ inactiveDays: 60 }),
          createdByAdminId: auth.admin.id,
        },
      ];
      for (const s of defaultSegments) {
        await prisma.crmSegment.create({ data: s }).catch(() => null);
      }
    }

    const allSegments = await prisma.crmSegment.findMany({ orderBy: { createdAt: "desc" } });

    return NextResponse.json({ tags: allTags, segments: allSegments });
  } catch (err: any) {
    console.error("Fetch Segments Error:", err);
    return NextResponse.json({ error: "Failed to fetch segments and tags" }, { status: 500 });
  }
}

// Create new Tag or Segment
export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { action, name, color, description, filterCriteria, userId, tagId } = body;

    if (action === "CREATE_TAG") {
      if (!name) return NextResponse.json({ error: "Tag name required" }, { status: 400 });
      const tag = await prisma.crmTag.create({
        data: { name: name.trim(), color: color || "blue", description },
      });
      return NextResponse.json({ success: true, tag });
    }

    if (action === "ASSIGN_TAG") {
      if (!userId || !tagId) return NextResponse.json({ error: "userId and tagId required" }, { status: 400 });
      const assignment = await prisma.crmUserTagAssignment.upsert({
        where: { userId_tagId: { userId, tagId } },
        create: { userId, tagId, assignedByAdminId: auth.admin.id },
        update: { assignedAt: new Date() },
      });
      return NextResponse.json({ success: true, assignment });
    }

    if (action === "REMOVE_TAG") {
      if (!userId || !tagId) return NextResponse.json({ error: "userId and tagId required" }, { status: 400 });
      await prisma.crmUserTagAssignment.deleteMany({
        where: { userId, tagId },
      });
      return NextResponse.json({ success: true });
    }

    if (action === "CREATE_SEGMENT") {
      if (!name) return NextResponse.json({ error: "Segment name required" }, { status: 400 });
      const segment = await prisma.crmSegment.create({
        data: {
          name: name.trim(),
          description,
          filterCriteria: typeof filterCriteria === "string" ? filterCriteria : JSON.stringify(filterCriteria || {}),
          createdByAdminId: auth.admin.id,
        },
      });
      return NextResponse.json({ success: true, segment });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    console.error("Segment Action Error:", err);
    return NextResponse.json({ error: err.message || "Failed to process segment action" }, { status: 500 });
  }
}
