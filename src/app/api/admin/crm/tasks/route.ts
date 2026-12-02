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
    const { userId, title, description, priority = "MEDIUM", dueDate } = body;

    if (!userId || !title) {
      return NextResponse.json({ error: "userId and title are required" }, { status: 400 });
    }

    const task = await prisma.crmTask.create({
      data: {
        userId,
        title: title.trim(),
        description: description ? description.trim() : null,
        assigneeAdminId: auth.admin.id,
        assigneeName: auth.admin.fullName || auth.admin.email,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    return NextResponse.json({ success: true, task });
  } catch (err: any) {
    console.error("Create Task Error:", err);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_NOTES");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { taskId, isCompleted } = body;

    if (!taskId) {
      return NextResponse.json({ error: "taskId is required" }, { status: 400 });
    }

    const updated = await prisma.crmTask.update({
      where: { id: taskId },
      data: {
        isCompleted: Boolean(isCompleted),
        completedAt: isCompleted ? new Date() : null,
      },
    });

    return NextResponse.json({ success: true, task: updated });
  } catch (err: any) {
    console.error("Update Task Error:", err);
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminPermission("CRM_NOTES");
  if (!auth.authorized || !auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      return NextResponse.json({ error: "taskId is required" }, { status: 400 });
    }

    await prisma.crmTask.delete({ where: { id: taskId } });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Delete Task Error:", err);
    return NextResponse.json({ error: "Failed to delete task" }, { status: 500 });
  }
}
