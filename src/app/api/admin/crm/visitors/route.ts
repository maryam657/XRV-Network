import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";
import { hasPermission, maskEmail, maskIp } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_VIEW");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.toLowerCase() || "";
  const country = searchParams.get("country");
  const device = searchParams.get("device");
  const userType = searchParams.get("userType"); // "all", "registered", "anonymous"
  const visitorId = searchParams.get("visitorId"); // for timeline modal inspection

  const canViewPii = hasPermission(auth.admin.role, "CRM_VIEW_PII");

  try {
    // If specific visitor timeline is requested
    if (visitorId) {
      const visitor = await prisma.crmVisitor.findUnique({
        where: { id: visitorId },
        include: {
          sessions: {
            orderBy: { startedAt: "desc" },
            take: 10,
            include: {
              events: {
                orderBy: { timestamp: "asc" },
              },
            },
          },
        },
      });

      if (!visitor) {
        return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
      }

      let linkedUser: any = null;
      if (visitor.userId) {
        const u = await prisma.user.findUnique({
          where: { id: visitor.userId },
          select: { id: true, email: true, fullName: true, role: true, kycStatus: true, createdAt: true },
        });
        if (u) {
          linkedUser = {
            ...u,
            email: canViewPii ? u.email : maskEmail(u.email),
          };
        }
      }

      const now = Date.now();
      const isOnline = now - new Date(visitor.lastSeenAt).getTime() < 5 * 60 * 1000;

      return NextResponse.json({
        visitor: {
          ...visitor,
          ipAddress: canViewPii ? visitor.ipAddress : maskIp(visitor.ipAddress),
          isOnline,
          linkedUser,
        },
      });
    }

    // List visitors
    const where: any = {};
    if (country && country !== "ALL") where.country = country;
    if (device && device !== "ALL") where.deviceType = device.toLowerCase();
    if (userType === "registered") where.userId = { not: null };
    if (userType === "anonymous") where.userId = null;

    const visitors = await prisma.crmVisitor.findMany({
      where,
      orderBy: { lastSeenAt: "desc" },
      take: 100,
      include: {
        sessions: {
          take: 1,
          orderBy: { startedAt: "desc" },
          include: {
            _count: { select: { events: true } },
          },
        },
      },
    });

    // Fetch user details for linked visitors
    const userIds = visitors.map((v) => v.userId).filter(Boolean) as string[];
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, email: true, fullName: true, role: true, kycStatus: true },
    });
    const userMap = new Map(users.map((u) => [u.id, u]));

    const now = Date.now();
    const formatted = visitors.map((v) => {
      const isOnline = now - new Date(v.lastSeenAt).getTime() < 5 * 60 * 1000;
      const linkedUser = v.userId ? userMap.get(v.userId) : null;
      const latestSession = v.sessions[0];
      const pagesCount = latestSession?._count?.events || 1;

      return {
        id: v.id,
        anonymousToken: v.anonymousToken,
        userId: v.userId,
        userName: linkedUser ? linkedUser.fullName : "Anonymous Visitor",
        userEmail: linkedUser ? (canViewPii ? linkedUser.email : maskEmail(linkedUser.email)) : null,
        userRole: linkedUser?.role || null,
        kycStatus: linkedUser?.kycStatus || null,
        ipAddress: canViewPii ? v.ipAddress : maskIp(v.ipAddress),
        country: v.country || "Global",
        city: v.city,
        deviceType: v.deviceType,
        browser: v.browser || "Browser",
        os: v.os || "OS",
        landingPage: v.landingPage || "/",
        referrer: v.referrer || "Direct",
        utmSource: v.utmSource,
        utmMedium: v.utmMedium,
        utmCampaign: v.utmCampaign,
        pagesViewed: pagesCount,
        durationSeconds: latestSession?.durationSeconds || 0,
        firstSeenAt: v.firstSeenAt,
        lastSeenAt: v.lastSeenAt,
        isOnline,
      };
    });

    const filtered = search
      ? formatted.filter(
          (v) =>
            v.userName.toLowerCase().includes(search) ||
            (v.userEmail && v.userEmail.toLowerCase().includes(search)) ||
            v.anonymousToken.toLowerCase().includes(search) ||
            v.landingPage.toLowerCase().includes(search)
        )
      : formatted;

    return NextResponse.json({
      visitors: filtered,
      totalCount: filtered.length,
      onlineCount: filtered.filter((v) => v.isOnline).length,
    });
  } catch (err: any) {
    console.error("CRM Visitors Error:", err);
    return NextResponse.json({ error: "Failed to fetch visitors" }, { status: 500 });
  }
}
