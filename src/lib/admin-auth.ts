import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { isAdminRole, AdminRole, Permission, hasPermission } from "./rbac";

const JWT_SECRET = process.env.JWT_SECRET || "xrv-super-secret-jwt-key-2025-production";
const ADMIN_TOKEN_COOKIE = "xrv_admin_token";
const ADMIN_SESSION_TTL_MINUTES = 30;

export interface AdminPayload {
  adminId: string;
  email: string;
  role: AdminRole;
  sessionId: string;
}

/**
 * Creates an admin session in the database and returns a signed JWT.
 */
export async function createAdminSession(
  userId: string,
  ipAddress = "127.0.0.1",
  userAgent = "Admin Portal"
): Promise<{ token: string; expiresAt: Date; sessionId: string }> {
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_MINUTES * 60 * 1000);
  const sessionToken = Math.random().toString(36).substring(2) + Date.now().toString(36);

  const session = await prisma.adminSession.create({
    data: {
      userId,
      sessionToken,
      ipAddress,
      userAgent,
      expiresAt,
    },
    include: {
      user: {
        select: { id: true, email: true, role: true },
      },
    },
  });

  const payload: AdminPayload = {
    adminId: session.userId,
    email: session.user.email,
    role: session.user.role as AdminRole,
    sessionId: session.id,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: `${ADMIN_SESSION_TTL_MINUTES}m` });

  return { token, expiresAt, sessionId: session.id };
}

/**
 * Retrieves and validates the currently authenticated administrative user.
 * Returns null if not authenticated or if the role is non-administrative.
 */
export async function getAuthenticatedAdmin(): Promise<{
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  sessionId: string;
} | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_TOKEN_COOKIE)?.value;
    if (!token) return null;

    const decoded = jwt.verify(token, JWT_SECRET) as AdminPayload;
    if (!decoded || !decoded.adminId || !decoded.sessionId) return null;

    // Verify session in DB
    const session = await prisma.adminSession.findUnique({
      where: { id: decoded.sessionId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            isTotpEnabled: true,
          },
        },
      },
    });

    if (!session || session.isRevoked || new Date() > session.expiresAt) {
      return null;
    }

    if (!isAdminRole(session.user.role)) {
      return null;
    }

    // Refresh heartbeat
    await prisma.adminSession.update({
      where: { id: session.id },
      data: { lastActiveAt: new Date() },
    });

    return {
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      role: session.user.role as AdminRole,
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

/**
 * Helper guard that checks if the current admin has a required permission.
 */
export async function requireAdminPermission(permission: Permission) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return { authorized: false, status: 401, error: "Authentication required", admin: null };
  }

  if (!hasPermission(admin.role, permission)) {
    return { authorized: false, status: 403, error: "Access denied: insufficient administrative permissions", admin };
  }

  return { authorized: true, status: 200, error: null, admin };
}

/**
 * Revokes an administrative session (logout).
 */
export async function revokeAdminSession(sessionId: string) {
  try {
    await prisma.adminSession.update({
      where: { id: sessionId },
      data: { isRevoked: true },
    });
  } catch (err) {
    console.error("Failed to revoke admin session:", err);
  }
}

/**
 * Revokes all sessions for an admin (force logout across devices).
 */
export async function revokeAllAdminSessions(userId: string) {
  try {
    await prisma.adminSession.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
  } catch (err) {
    console.error("Failed to revoke all sessions:", err);
  }
}
