import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { maskEmail } from "@/lib/rbac";

async function processUnsubscribe(token?: string | null, userId?: string | null, resubscribe = false) {
  if (!token && !userId) {
    return { ok: false, status: 400, error: "Unsubscribe token or userId is required." };
  }

  const pref = token
    ? await prisma.crmEmailPreference.findUnique({ where: { unsubscribeToken: token } })
    : await prisma.crmEmailPreference.findUnique({ where: { userId: userId! } });

  if (!pref) {
    return { ok: false, status: 404, error: "Invalid or expired unsubscribe link." };
  }

  const updated = await prisma.crmEmailPreference.update({
    where: { id: pref.id },
    data: resubscribe
      ? { isUnsubscribed: false, marketingOptIn: true }
      : { isUnsubscribed: true, marketingOptIn: false },
  });

  const user = await prisma.user.findUnique({
    where: { id: pref.userId },
    select: { email: true, fullName: true },
  });

  return {
    ok: true,
    status: 200,
    email: user ? maskEmail(user.email) : "user@example.com",
    isUnsubscribed: updated.isUnsubscribed,
    marketingOptIn: updated.marketingOptIn,
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const userId = searchParams.get("userId");

  try {
    const res = await processUnsubscribe(token, userId, false);
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }
    return NextResponse.json({ success: true, ...res });
  } catch (err) {
    console.error("Unsubscribe GET error:", err);
    return NextResponse.json({ error: "Failed to process unsubscribe request" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, userId, resubscribe = false } = body;
    const res = await processUnsubscribe(token, userId, Boolean(resubscribe));
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }
    return NextResponse.json({ success: true, ...res });
  } catch (err) {
    console.error("Unsubscribe POST error:", err);
    return NextResponse.json({ error: "Failed to update email preference" }, { status: 500 });
  }
}
