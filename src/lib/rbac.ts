/**
 * RBAC (Role-Based Access Control) Engine for XRV Network Admin Panel
 * Strictly enforces the principle of least privilege across 6 administrative roles.
 */

export type AdminRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "FINANCE_ADMIN"
  | "KYC_REVIEWER"
  | "LISTING_MODERATOR"
  | "SUPPORT_AGENT";

export const ADMIN_ROLES: AdminRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "FINANCE_ADMIN",
  "KYC_REVIEWER",
  "LISTING_MODERATOR",
  "SUPPORT_AGENT",
];

export type Permission =
  | "MANAGE_ADMINS"
  | "GLOBAL_KILL_SWITCH"
  | "VIEW_USERS"
  | "MANAGE_USERS"
  | "RESET_2FA"
  | "REVIEW_KYC"
  | "MODERATE_LISTINGS"
  | "RESOLVE_DEALS"
  | "VIEW_LEDGER"
  | "PROPOSE_ADJUSTMENT"
  | "APPROVE_ADJUSTMENT"
  | "MANAGE_XRV_RATE"
  | "MANAGE_DEPOSITS"
  | "APPROVE_WITHDRAWALS"
  | "MANAGE_ORDERS"
  | "MANAGE_MERCHANTS"
  | "MANAGE_AFFILIATES"
  | "MANAGE_SUPPORT"
  | "MANAGE_CONTENT"
  | "MANAGE_SETTINGS"
  | "VIEW_AUDIT_LOGS"
  | "RUN_RECONCILIATION"
  // CRM Module Permissions
  | "CRM_VIEW"
  | "CRM_NOTES"
  | "CRM_RESTRICT"
  | "CRM_BLOCK"
  | "CRM_EXPORT"
  | "CRM_VIEW_PII";

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  SUPER_ADMIN: [
    "MANAGE_ADMINS",
    "GLOBAL_KILL_SWITCH",
    "VIEW_USERS",
    "MANAGE_USERS",
    "RESET_2FA",
    "REVIEW_KYC",
    "MODERATE_LISTINGS",
    "RESOLVE_DEALS",
    "VIEW_LEDGER",
    "PROPOSE_ADJUSTMENT",
    "APPROVE_ADJUSTMENT",
    "MANAGE_XRV_RATE",
    "MANAGE_DEPOSITS",
    "APPROVE_WITHDRAWALS",
    "MANAGE_ORDERS",
    "MANAGE_MERCHANTS",
    "MANAGE_AFFILIATES",
    "MANAGE_SUPPORT",
    "MANAGE_CONTENT",
    "MANAGE_SETTINGS",
    "VIEW_AUDIT_LOGS",
    "RUN_RECONCILIATION",
    "CRM_VIEW",
    "CRM_NOTES",
    "CRM_RESTRICT",
    "CRM_BLOCK",
    "CRM_EXPORT",
    "CRM_VIEW_PII",
  ],
  ADMIN: [
    "GLOBAL_KILL_SWITCH",
    "VIEW_USERS",
    "MANAGE_USERS",
    "REVIEW_KYC",
    "MODERATE_LISTINGS",
    "RESOLVE_DEALS",
    "VIEW_LEDGER",
    "PROPOSE_ADJUSTMENT",
    "APPROVE_ADJUSTMENT",
    "MANAGE_DEPOSITS",
    "APPROVE_WITHDRAWALS",
    "MANAGE_ORDERS",
    "MANAGE_MERCHANTS",
    "MANAGE_AFFILIATES",
    "MANAGE_SUPPORT",
    "MANAGE_CONTENT",
    "MANAGE_SETTINGS",
    "VIEW_AUDIT_LOGS",
    "RUN_RECONCILIATION",
    "CRM_VIEW",
    "CRM_NOTES",
    "CRM_RESTRICT",
    "CRM_BLOCK",
    "CRM_EXPORT",
    "CRM_VIEW_PII",
  ],
  FINANCE_ADMIN: [
    "GLOBAL_KILL_SWITCH",
    "VIEW_USERS",
    "VIEW_LEDGER",
    "PROPOSE_ADJUSTMENT",
    "APPROVE_ADJUSTMENT",
    "MANAGE_XRV_RATE",
    "MANAGE_DEPOSITS",
    "APPROVE_WITHDRAWALS",
    "MANAGE_ORDERS",
    "MANAGE_MERCHANTS",
    "MANAGE_AFFILIATES",
    "VIEW_AUDIT_LOGS",
    "RUN_RECONCILIATION",
    "CRM_VIEW",
    "CRM_RESTRICT",
    "CRM_EXPORT",
  ],
  KYC_REVIEWER: [
    "VIEW_USERS",
    "REVIEW_KYC",
    "CRM_VIEW",
    "CRM_VIEW_PII",
  ],
  LISTING_MODERATOR: [
    "VIEW_USERS",
    "MODERATE_LISTINGS",
    "RESOLVE_DEALS",
  ],
  SUPPORT_AGENT: [
    "VIEW_USERS",
    "MANAGE_SUPPORT",
    "MANAGE_ORDERS",
    "CRM_VIEW",
    "CRM_NOTES",
  ],
};

export function isAdminRole(role: string): role is AdminRole {
  return ADMIN_ROLES.includes(role as AdminRole);
}

export function hasPermission(role: string, permission: Permission): boolean {
  if (!isAdminRole(role)) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function getRoleBadgeColor(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "bg-purple-500/20 text-purple-400 border-purple-500/40";
    case "ADMIN":
      return "bg-blue-500/20 text-blue-400 border-blue-500/40";
    case "FINANCE_ADMIN":
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
    case "KYC_REVIEWER":
      return "bg-amber-500/20 text-amber-400 border-amber-500/40";
    case "LISTING_MODERATOR":
      return "bg-teal-500/20 text-teal-400 border-teal-500/40";
    case "SUPPORT_AGENT":
      return "bg-pink-500/20 text-pink-400 border-pink-500/40";
    default:
      return "bg-slate-500/20 text-slate-400 border-slate-500/40";
  }
}

/**
 * PII Masking Utilities
 * Masked by default; revealed only with CRM_VIEW_PII with audit logging.
 */
export function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return "***@***.com";
  const [local, domain] = email.split("@");
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

export function maskPhone(phone?: string | null): string {
  if (!phone) return "Not provided";
  const cleaned = phone.trim();
  if (cleaned.length <= 4) return "****";
  const start = cleaned.slice(0, 4);
  const end = cleaned.slice(-2);
  return `${start} **** ${end}`;
}

export function maskIp(ip?: string | null): string {
  if (!ip) return "127.0.0.1";
  const parts = ip.split(".");
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.*.*`;
  }
  return ip.slice(0, 6) + "****";
}
