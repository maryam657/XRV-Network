"use client";

import { useEffect, useState } from "react";
import {
  ShieldAlert,
  Users,
  UserPlus,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  DollarSign,
  KeyRound,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { getRoleBadgeColor } from "@/lib/rbac";

export default function AdminSettingsPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Provision Admin Modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("ADMIN");
  const [tempPass, setTempPass] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  const fetchTeam = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/team");
      const data = await res.json();
      if (data.admins) setAdmins(data.admins);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ text: "", ok: true });

    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName,
          role,
          temporaryPassword: tempPass,
          reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Provisioning failed");

      setMsg({ text: data.message, ok: true });
      setTimeout(() => {
        setShowInviteModal(false);
        setEmail("");
        setFullName("");
        setTempPass("");
        setReason("");
        fetchTeam();
      }, 1500);
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-purple-400" />
          Enterprise Administration & Team Provisioning
        </h1>
        <p className="text-xs text-white/50 font-mono mt-1">
          Super Admin Access Control, Discrete RBAC Role Provisioning & Security Settings
        </p>
      </div>

      {/* ADMIN TEAM TABLE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-400" />
            Administrative Team Members ({admins.length})
          </h2>

          <button
            onClick={() => {
              setShowInviteModal(true);
              setMsg({ text: "", ok: true });
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            Provision Admin
          </button>
        </div>

        <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-16 flex justify-center items-center text-white/40">
              <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
              <span className="text-xs font-mono">Loading administrative team...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                  <tr>
                    <th className="py-4 px-6">Admin Name</th>
                    <th className="py-4 px-4">Email</th>
                    <th className="py-4 px-4">Assigned Role</th>
                    <th className="py-4 px-4">2FA Enrolled</th>
                    <th className="py-4 px-6">Provisioned Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {admins.map((adm) => (
                    <tr key={adm.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6 font-bold text-white">{adm.fullName}</td>
                      <td className="py-4 px-4 font-mono text-white/60">{adm.email}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${getRoleBadgeColor(
                            adm.role
                          )}`}
                        >
                          {adm.role.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {adm.isTotpEnabled ? (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">
                            Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-semibold">
                            Demo Mode
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 font-mono text-white/40 text-[11px]">
                        {new Date(adm.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* SECURITY AND RATE PARAMETERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Token Valuation Mechanics */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            XRV Token Platform Valuation
          </h2>
          <div className="p-4 rounded-2xl bg-white/5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Current Valuation:</span>
              <span className="font-mono font-bold text-emerald-400">1 XRV = 1.000000 USDT</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Change Notice Period:</span>
              <span className="font-mono text-white">24 Hours Required</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Reserves Peg:</span>
              <span className="text-white">$\ge 100\%$ Liquid On-Chain USDT</span>
            </div>
          </div>
          <p className="text-[11px] text-white/40 leading-relaxed">
            Every rate change is recorded with old/new values and a mandatory 24h notice period before activation.
          </p>
        </div>

        {/* Admin Session Security */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-400" />
            Admin Security & Session Hardening
          </h2>
          <div className="p-4 rounded-2xl bg-white/5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Inactivity Session Timeout:</span>
              <span className="font-mono text-white font-bold">30 Minutes</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Two-Factor Authentication:</span>
              <span className="text-emerald-400 font-bold">MANDATORY (TOTP)</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Lockout Policy:</span>
              <span className="text-white">60s Lockout after 5 Failures</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Audit Logging:</span>
              <span className="text-purple-300 font-bold">Append-Only Immutability</span>
            </div>
          </div>
        </div>
      </div>

      {/* PROVISION ADMIN MODAL */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <form
            onSubmit={handleProvision}
            className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-400" />
                Provision Administrative User
              </h3>
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="text-white/40 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Asad Compliance"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="compliance@xrvnetwork.com"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Assigned RBAC Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value="ADMIN">ADMIN (Operations Manager)</option>
                <option value="FINANCE_ADMIN">FINANCE_ADMIN (Treasury & Ledger)</option>
                <option value="KYC_REVIEWER">KYC_REVIEWER (Identity Compliance)</option>
                <option value="LISTING_MODERATOR">LISTING_MODERATOR (Real Estate Deals)</option>
                <option value="SUPPORT_AGENT">SUPPORT_AGENT (Customer Service)</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN (Full Platform Authority)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Temporary Password</label>
              <input
                type="text"
                required
                value={tempPass}
                onChange={(e) => setTempPass(e.target.value)}
                placeholder="AdminSecure2025!"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">
                Administrative Reason <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for onboarding new admin..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {msg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  msg.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                }`}
              >
                {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {msg.text}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Provision Account"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
