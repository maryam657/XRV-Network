const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding User CRM demo data (visitors, device fingerprints, appeals, tags)...");

  // 1. Fetch some existing users to link
  const users = await prisma.user.findMany({ take: 6 });
  if (users.length === 0) {
    console.log("No users found to link CRM data.");
    return;
  }

  const userA = users[0];
  const userB = users[1] || users[0];
  const userC = users[2] || users[0];

  // 2. Seed Visitors
  const now = new Date();
  const visitorTokens = [
    { token: "vis_demo_anon_01", country: "Pakistan", city: "Lahore", device: "desktop", browser: "Chrome", os: "Windows", path: "/funds/trade", userId: null },
    { token: "vis_demo_anon_02", country: "UAE", city: "Dubai", device: "mobile", browser: "Safari", os: "iOS", path: "/marketplace", userId: null },
    { token: "vis_demo_user_01", country: "Pakistan", city: "Islamabad", device: "desktop", browser: "Edge", os: "Windows", path: "/funds/trade", userId: userA.id },
    { token: "vis_demo_user_02", country: "United Kingdom", city: "London", device: "desktop", browser: "Firefox", os: "macOS", path: "/admin/orders", userId: userB.id },
    { token: "vis_demo_anon_03", country: "United States", city: "New York", device: "desktop", browser: "Chrome", os: "macOS", path: "/affiliate", userId: null },
  ];

  for (const v of visitorTokens) {
    const visitor = await prisma.crmVisitor.upsert({
      where: { anonymousToken: v.token },
      create: {
        anonymousToken: v.token,
        userId: v.userId,
        ipAddress: v.country === "Pakistan" ? "182.185.120.45" : "86.12.44.110",
        country: v.country,
        city: v.city,
        deviceType: v.device,
        browser: v.browser,
        os: v.os,
        landingPage: v.path,
        firstSeenAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        lastSeenAt: now,
      },
      update: {
        lastSeenAt: now,
      },
    });

    // Create session and page clicks
    const session = await prisma.crmVisitorSession.create({
      data: {
        visitorId: visitor.id,
        userId: v.userId,
        startedAt: new Date(now.getTime() - 30 * 60 * 1000),
        durationSeconds: 320,
      },
    });

    await prisma.crmPageEvent.createMany({
      data: [
        { sessionId: session.id, path: "/", title: "XRV Home", timestamp: new Date(now.getTime() - 28 * 60 * 1000) },
        { sessionId: session.id, path: v.path, title: "Marketplace / Desk", timestamp: new Date(now.getTime() - 25 * 60 * 1000) },
        { sessionId: session.id, path: "/funds/trade", title: "Trade Desk", timestamp: new Date(now.getTime() - 20 * 60 * 1000) },
      ],
    });
  }

  // 3. Seed Multi-Accounting deliberate correlation between User B and User C
  const sharedHardwareHash = "canvas-fp-88b91a27e3ff09";
  const sharedPublicIp = "39.40.112.55";

  await prisma.userDeviceFingerprint.upsert({
    where: { id: "fp-user-b" },
    create: {
      id: "fp-user-b",
      userId: userB.id,
      deviceHash: sharedHardwareHash,
      deviceType: "desktop",
      browser: "Chrome 122",
      os: "Windows 11",
      lastUsedIp: sharedPublicIp,
    },
    update: {},
  });

  await prisma.userDeviceFingerprint.upsert({
    where: { id: "fp-user-c" },
    create: {
      id: "fp-user-c",
      userId: userC.id,
      deviceHash: sharedHardwareHash, // Deliberate shared device!
      deviceType: "desktop",
      browser: "Chrome 122",
      os: "Windows 11",
      lastUsedIp: sharedPublicIp,
    },
    update: {},
  });

  await prisma.userIpRecord.upsert({
    where: { id: "ip-user-b" },
    create: {
      id: "ip-user-b",
      userId: userB.id,
      ipAddress: sharedPublicIp,
      country: "Pakistan",
      city: "Rawalpindi",
    },
    update: {},
  });

  await prisma.userIpRecord.upsert({
    where: { id: "ip-user-c" },
    create: {
      id: "ip-user-c",
      userId: userC.id,
      ipAddress: sharedPublicIp,
      country: "Pakistan",
      city: "Rawalpindi",
    },
    update: {},
  });

  // 4. Seed an active restriction and a pending appeal for User C
  const sampleRestriction = await prisma.userRestriction.create({
    data: {
      userId: userC.id,
      type: "RESTRICT_BUY",
      reason: "Suspicious linked accounts on identical device fingerprint.",
      userNotice: "Your account is temporarily restricted from placing BUY orders pending identity verification.",
      issuedByAdminId: userA.id,
    },
  });

  await prisma.userAppeal.create({
    data: {
      userId: userC.id,
      restrictionId: sampleRestriction.id,
      subject: "Appeal regarding BUY restriction",
      explanation: "I was accessing the platform from my brother's laptop while visiting. We have separate bank accounts and ID documents. Please review and lift the restriction.",
      status: "PENDING",
    },
  });

  // 5. Seed CRM Note
  await prisma.crmNote.create({
    data: {
      userId: userC.id,
      adminId: userA.id,
      adminName: userA.fullName || "Admin",
      content: "Flagged by risk engine for shared hardware fingerprint with account " + userB.email + ". Awaiting KYC documents clarification.",
      isPinned: true,
    },
  });

  // 6. Seed CRM Task
  await prisma.crmTask.create({
    data: {
      userId: userC.id,
      title: "Review video selfie and utility bill verification",
      assigneeAdminId: userA.id,
      assigneeName: userA.fullName || "Admin",
      priority: "HIGH",
      dueDate: new Date(now.getTime() + 48 * 60 * 60 * 1000),
    },
  });

  console.log("✅ User CRM demo data successfully seeded!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
