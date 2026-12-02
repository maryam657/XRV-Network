import { prisma } from "@/lib/prisma";

export interface LogAdminActionParams {
  adminId: string;
  action: string;
  targetResource: string;
  targetId: string;
  reason: string;
  ipAddress?: string;
  beforeState?: Record<string, any> | null;
  afterState?: Record<string, any> | null;
}

/**
 * Creates an immutable audit log record for administrative operations.
 * State diffs are stored as serialized JSON.
 */
export async function logAdminAction(params: LogAdminActionParams) {
  try {
    return await prisma.adminAuditLog.create({
      data: {
        adminId: params.adminId,
        action: params.action,
        targetResource: params.targetResource,
        targetId: params.targetId,
        reason: params.reason,
        ipAddress: params.ipAddress || "127.0.0.1",
        beforeState: params.beforeState ? JSON.stringify(params.beforeState) : null,
        afterState: params.afterState ? JSON.stringify(params.afterState) : null,
      },
    });
  } catch (error) {
    console.error("Failed to write to AdminAuditLog:", error);
    // Audit logging failure should be logged to stderr; never silently pass in production
    return null;
  }
}
