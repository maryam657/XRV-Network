import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_NOTES");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { userId, content, isPinned = false } = body;

    if (!userId || !content) {
      return NextResponse.json({ error: "userId and content are required" }, { status: 400 });
    }

    const note = await prisma.crmNote.create({
      data: {
        userId,
        adminId: auth.admin.id,
        adminName: auth.admin.fullName || auth.admin.email,
        content: content.trim(),
        isPinned: Boolean(isPinned),
      },
    });

    return NextResponse.json({ success: true, note });
  } catch (err: any) {
    console.error("Create Note Error:", err);
    return NextResponse.json({ error: "Failed to create note" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_NOTES");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { noteId, isPinned } = body;

    if (!noteId) {
      return NextResponse.json({ error: "noteId is required" }, { status: 400 });
    }

    const updated = await prisma.crmNote.update({
      where: { id: noteId },
      data: { isPinned: Boolean(isPinned) },
    });

    return NextResponse.json({ success: true, note: updated });
  } catch (err: any) {
    console.error("Update Note Error:", err);
    return NextResponse.json({ error: "Failed to update note" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_NOTES");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(req.url);
    const noteId = searchParams.get("noteId");

    if (!noteId) {
      return NextResponse.json({ error: "noteId is required" }, { status: 400 });
    }

    await prisma.crmNote.delete({ where: { id: noteId } });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Delete Note Error:", err);
    return NextResponse.json({ error: "Failed to delete note" }, { status: 500 });
  }
}
