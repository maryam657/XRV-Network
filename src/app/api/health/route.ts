import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbUrl = (process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL || "").trim();
  const dbType = dbUrl.startsWith("postgres")
    ? "postgresql"
    : dbUrl.startsWith("file:")
    ? "sqlite"
    : "unconfigured";

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      service: "XRV Network",
      database: "connected",
      dbType,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Health check DB error:", error);
    return NextResponse.json(
      {
        status: "degraded",
        service: "XRV Network",
        database: "unreachable",
        dbType,
        hint:
          dbType !== "postgresql"
            ? "Add a PostgreSQL DATABASE_URL (Neon, Supabase, or Netlify DB) in Netlify Environment Variables and redeploy."
            : "Verify PostgreSQL connection string and SSL settings.",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
