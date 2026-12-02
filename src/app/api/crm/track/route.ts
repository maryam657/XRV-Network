import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      anonymousToken,
      userId,
      path,
      title,
      referrer,
      deviceType = "desktop",
      browser,
      os,
      utmSource,
      utmMedium,
      utmCampaign,
      consentAnalytics = true,
    } = body;

    if (!anonymousToken) {
      return NextResponse.json({ error: "anonymousToken is required" }, { status: 400 });
    }

    // Capture approximate IP and Geo
    const ipAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    // 1. Check or Record Consent
    if (consentAnalytics) {
      await prisma.crmConsentRecord.create({
        data: {
          visitorToken: anonymousToken,
          userId: userId || null,
          analyticsAllowed: true,
          ipAddress,
        },
      }).catch(() => null); // non-blocking
    }

    // 2. Find or Upsert CrmVisitor
    let visitor = await prisma.crmVisitor.findUnique({
      where: { anonymousToken },
    });

    const now = new Date();

    if (!visitor) {
      visitor = await prisma.crmVisitor.create({
        data: {
          anonymousToken,
          userId: userId || null,
          ipAddress,
          userAgent: userAgent.slice(0, 300),
          deviceType: deviceType || "desktop",
          browser: browser || "Unknown Browser",
          os: os || "Unknown OS",
          referrer: referrer ? referrer.slice(0, 300) : null,
          utmSource: utmSource || null,
          utmMedium: utmMedium || null,
          utmCampaign: utmCampaign || null,
          landingPage: path ? path.slice(0, 200) : "/",
          firstSeenAt: now,
          lastSeenAt: now,
        },
      });
    } else {
      // Update last seen and link user if user signed in
      const updateData: any = {
        lastSeenAt: now,
        ipAddress,
      };
      if (userId && !visitor.userId) {
        updateData.userId = userId;
      }
      visitor = await prisma.crmVisitor.update({
        where: { id: visitor.id },
        data: updateData,
      });
    }

    // 3. Find active session (last 30 minutes) or create new session
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    let session = await prisma.crmVisitorSession.findFirst({
      where: {
        visitorId: visitor.id,
        startedAt: { gte: thirtyMinutesAgo },
      },
      orderBy: { startedAt: "desc" },
    });

    if (!session) {
      session = await prisma.crmVisitorSession.create({
        data: {
          visitorId: visitor.id,
          userId: userId || visitor.userId || null,
          startedAt: now,
          durationSeconds: 0,
        },
      });
    } else {
      // Update session duration
      const durationSeconds = Math.max(0, Math.floor((now.getTime() - session.startedAt.getTime()) / 1000));
      await prisma.crmVisitorSession.update({
        where: { id: session.id },
        data: {
          endedAt: now,
          durationSeconds,
          userId: userId || session.userId || null,
        },
      });
    }

    // 4. Log Page Event (no keystrokes or sensitive payloads)
    if (path) {
      await prisma.crmPageEvent.create({
        data: {
          sessionId: session.id,
          path: path.slice(0, 200),
          title: title ? title.slice(0, 200) : null,
          referrer: referrer ? referrer.slice(0, 300) : null,
          timestamp: now,
        },
      });
    }

    // 5. Track User Device Fingerprint & IP if user is authenticated
    const targetUserId = userId || visitor.userId;
    if (targetUserId) {
      // Simple deterministic client device hash from browser + os + userAgent
      const rawFingerprint = `${browser || "b"}-${os || "o"}-${deviceType}-${userAgent.slice(0, 50)}`;
      const deviceHash = Buffer.from(rawFingerprint).toString("base64").slice(0, 32);

      const existingFingerprint = await prisma.userDeviceFingerprint.findFirst({
        where: { userId: targetUserId, deviceHash },
      });

      if (!existingFingerprint) {
        await prisma.userDeviceFingerprint.create({
          data: {
            userId: targetUserId,
            deviceHash,
            deviceType: deviceType || "desktop",
            browser: browser || "Unknown",
            os: os || "Unknown",
            lastUsedIp: ipAddress,
            firstSeenAt: now,
            lastSeenAt: now,
          },
        });
      } else {
        await prisma.userDeviceFingerprint.update({
          where: { id: existingFingerprint.id },
          data: { lastSeenAt: now, lastUsedIp: ipAddress },
        });
      }

      const existingIp = await prisma.userIpRecord.findFirst({
        where: { userId: targetUserId, ipAddress },
      });

      if (!existingIp) {
        await prisma.userIpRecord.create({
          data: {
            userId: targetUserId,
            ipAddress,
            country: visitor.country || "Global",
            city: visitor.city || null,
            firstSeenAt: now,
            lastSeenAt: now,
          },
        });
      } else {
        await prisma.userIpRecord.update({
          where: { id: existingIp.id },
          data: { lastSeenAt: now },
        });
      }
    }

    return NextResponse.json({
      success: true,
      visitorId: visitor.id,
      sessionId: session.id,
    });
  } catch (err: any) {
    console.error("CRM Tracking error:", err);
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }
}
