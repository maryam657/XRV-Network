"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Shield,
  Award,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  Eye,
  Filter,
  Loader2,
  MoreVertical,
  ChevronRight,
  ShieldAlert,
  Mail,
} from "lucide-react";
import { getRoleBadgeColor } from "@/lib/rbac";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [kycFilter, setKycFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  // Action Modal State
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [actionType, setActionType] = useState<"ROLE" | "RESET_2FA" | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState({ text: "", ok: true });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (roleFilter !== "ALL") params.set("role", roleFilter);
      if (kycFilter !== "ALL") params.set("kycStatus", kycFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (data.users) setUsers(data.users);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, kycFilter]);

  const handleExecuteAction = async () => {
    if (!reason.trim()) {
      setActionMsg({ text: "A reason is mandatory for administrative audit logging.", ok: false });
      return;
    }

    setSubmitting(true);
    setActionMsg({ text: "", ok: true });

    try {
      if (actionType === "ROLE") {
        const res = await fetch("/api/admin/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: selectedUser.id,
            role: targetRole,
            reason,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update role");
        setActionMsg({ text: `Role updated to ${targetRole} successfully.`, ok: true });
      } else if (actionType === "RESET_2FA") {
        const res = await fetch(`/api/admin/users/${selectedUser.id}/reset-2fa`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to reset 2FA");
        setActionMsg({ text: "2FA has been reset successfully.", ok: true });
      }

      setTimeout(() => {
        setActionType(null);
        setSelectedUser(null);
        setReason("");
        fetchUsers();
      }, 1500);
    } catch (err: any) {
      setActionMsg({ text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-400" />
            User Account Management
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            RBAC Role Assignments, Ledger Balance Audits, and 2FA Resets
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={
              selectedUserIds.length > 0
                ? `/admin/crm/emails?userIds=${selectedUserIds.join(",")}`
                : "/admin/crm/emails"
            }
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-blue hover:bg-blue-600 text-white text-xs font-bold shadow-lg shadow-brand-blue/25 transition"
          >
            <Mail className="w-4 h-4" />
            <span>
              {selectedUserIds.length > 0
                ? `Send Email (${selectedUserIds.length} Selected)`
                : "Send Email Campaign"}
            </span>
          </Link>
          <div className="text-xs text-white/40 font-mono">
            Showing {users.length} active account{users.length === 1 ? "" : "s"}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[#12161C] border border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, referral..."
            className="w-full bg-[#080B0E] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white/70 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">All Roles</option>
            <option value="USER">User (Standard)</option>
            <option value="SELLER_AGENT">Seller / Agent</option>
            <option value="AFFILIATE">Affiliate</option>
            <option value="SUPPORT_AGENT">Support Agent</option>
            <option value="KYC_REVIEWER">KYC Reviewer</option>
            <option value="LISTING_MODERATOR">Listing Moderator</option>
            <option value="FINANCE_ADMIN">Finance Admin</option>
            <option value="ADMIN">Admin</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>

          {/* KYC Filter */}
          <select
            value={kycFilter}
            onChange={(e) => setKycFilter(e.target.value)}
            className="bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white/70 focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">All KYC Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending Review</option>
            <option value="REJECTED">Rejected</option>
            <option value="NOT_SUBMITTED">Not Submitted</option>
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
            <span className="text-xs font-mono">Loading user directory...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="p-16 text-center text-white/40">
            <p className="text-sm">No accounts found matching search filters.</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards View (< 768px) */}
            <div className="md:hidden divide-y divide-white/5">
              {users.map((u) => (
                <div key={u.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        aria-label={`Select ${u.fullName}`}
                        checked={selectedUserIds.includes(u.id)}
                        onChange={() =>
                          setSelectedUserIds((prev) =>
                            prev.includes(u.id) ? prev.filter((id) => id !== u.id) : [...prev, u.id]
                          )
                        }
                        className="w-4 h-4 rounded border-white/20 bg-slate-950 text-brand-blue shrink-0"
                      />
                      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-white text-sm shrink-0">
                        {u.fullName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white text-sm truncate">{u.fullName}</p>
                        <p className="text-[11px] text-white/40 font-mono truncate">{u.email}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${getRoleBadgeColor(
                        u.role
                      )}`}
                    >
                      {u.role.replace("_", " ")}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#080B0E] border border-white/5 text-xs">
                    <div>
                      <span className="text-[10px] text-white/40 block">Balance</span>
                      <span className="font-mono font-bold text-white">
                        ${u.balanceUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-white/40 block">KYC</span>
                      <span className="font-mono font-semibold text-amber-400">{u.kycStatus}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-white/40 block">2FA</span>
                      <span className={`font-mono font-semibold ${u.isTotpEnabled ? "text-emerald-400" : "text-white/40"}`}>
                        {u.isTotpEnabled ? "Enabled" : "Off"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold transition-colors"
                    >
                      <Eye className="w-4 h-4" /> 360 Dossier
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUser(u);
                        setTargetRole(u.role);
                        setActionType("ROLE");
                        setActionMsg({ text: "", ok: true });
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Shield className="w-4 h-4" /> Role
                    </button>
                    {u.isTotpEnabled && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(u);
                          setActionType("RESET_2FA");
                          setActionMsg({ text: "", ok: true });
                        }}
                        aria-label="Force Reset 2FA"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 transition-colors"
                      >
                        <KeyRound className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Data Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                  <tr>
                    <th className="py-4 ps-6 pe-2 w-10">
                      <input
                        type="checkbox"
                        aria-label="Select all users"
                        checked={users.length > 0 && selectedUserIds.length === users.length}
                        onChange={(e) =>
                          setSelectedUserIds(e.target.checked ? users.map((u) => u.id) : [])
                        }
                        className="w-4 h-4 rounded border-white/20 bg-slate-950 text-brand-blue"
                      />
                    </th>
                    <th className="py-4 px-4">User Profile</th>
                    <th className="py-4 px-4">RBAC Role</th>
                    <th className="py-4 px-4">KYC Status</th>
                    <th className="py-4 px-4 text-right">Available USDT</th>
                    <th className="py-4 px-4">2FA Active</th>
                    <th className="py-4 px-4">Created Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Select Checkbox */}
                      <td className="py-4 ps-6 pe-2">
                        <input
                          type="checkbox"
                          aria-label={`Select ${u.fullName}`}
                          checked={selectedUserIds.includes(u.id)}
                          onChange={() =>
                            setSelectedUserIds((prev) =>
                              prev.includes(u.id) ? prev.filter((id) => id !== u.id) : [...prev, u.id]
                            )
                          }
                          className="w-4 h-4 rounded border-white/20 bg-slate-950 text-brand-blue"
                        />
                      </td>
                      {/* User Profile */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white text-xs">
                            {u.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-white text-xs">{u.fullName}</p>
                            <p className="text-[11px] text-white/40 font-mono">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* RBAC Role */}
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${getRoleBadgeColor(
                            u.role
                          )}`}
                        >
                          {u.role.replace("_", " ")}
                        </span>
                      </td>

                      {/* KYC Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            u.kycStatus === "APPROVED"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : u.kycStatus === "PENDING"
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 animate-pulse"
                              : u.kycStatus === "REJECTED"
                              ? "bg-red-500/15 text-red-400 border border-red-500/30"
                              : "bg-white/5 text-white/40"
                          }`}
                        >
                          {u.kycStatus}
                        </span>
                      </td>

                      {/* Available USDT */}
                      <td className="py-4 px-4 text-right font-mono font-bold text-white">
                        ${u.balanceUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      {/* 2FA */}
                      <td className="py-4 px-4">
                        {u.isTotpEnabled ? (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold">
                            Enabled
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/30">
                            Disabled
                          </span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td className="py-4 px-4 font-mono text-white/40 text-[11px]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/users/${u.id}`}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                            title="View User 360 Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => {
                              setSelectedUser(u);
                              setTargetRole(u.role);
                              setActionType("ROLE");
                              setActionMsg({ text: "", ok: true });
                            }}
                            className="p-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 transition-colors"
                            title="Change Role"
                          >
                            <Shield className="w-3.5 h-3.5" />
                          </button>

                          {u.isTotpEnabled && (
                            <button
                              onClick={() => {
                                setSelectedUser(u);
                                setActionType("RESET_2FA");
                                setActionMsg({ text: "", ok: true });
                              }}
                              className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 transition-colors"
                              title="Force Reset 2FA"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* ACTION MODAL (Bottom Sheet on Mobile, Dialog on Desktop) */}
      {actionType && selectedUser && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-5 animate-scaleUp">
            <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-purple-400" />
                {actionType === "ROLE" ? "Modify User RBAC Role" : "Emergency 2FA Reset"}
              </h3>
              <button
                onClick={() => setActionType(null)}
                className="text-white/40 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-xs">
              <p className="font-bold text-white">{selectedUser.fullName}</p>
              <p className="text-white/40 font-mono text-[11px]">{selectedUser.email}</p>
            </div>

            {actionType === "ROLE" && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/70">Select New Role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                >
                  <option value="USER">USER (Standard Client)</option>
                  <option value="SELLER_AGENT">SELLER_AGENT</option>
                  <option value="AFFILIATE">AFFILIATE (Sales Partner)</option>
                  <option value="SUPPORT_AGENT">SUPPORT_AGENT</option>
                  <option value="KYC_REVIEWER">KYC_REVIEWER</option>
                  <option value="LISTING_MODERATOR">LISTING_MODERATOR</option>
                  <option value="FINANCE_ADMIN">FINANCE_ADMIN</option>
                  <option value="ADMIN">ADMIN (Operations)</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN (Full Control)</option>
                </select>
              </div>
            )}

            {actionType === "RESET_2FA" && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                ⚠️ Warning: This will immediately invalidate the user's authenticator secret. They will be required to re-enroll in 2FA upon next login.
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/70">
                Administrative Reason <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason is required for append-only audit trail logging..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {actionMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  actionMsg.ok
                    ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                    : "bg-red-500/10 border border-red-500/30 text-red-400"
                }`}
              >
                {actionMsg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {actionMsg.text}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setActionType(null)}
                className="w-1/3 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting || !reason.trim()}
                onClick={handleExecuteAction}
                className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Action"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
