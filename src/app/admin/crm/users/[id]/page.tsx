"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  DollarSign,
  TrendingUp,
  CreditCard,
  Layers,
  History,
  Monitor,
  Share2,
  Headphones,
  CheckSquare,
  FileText,
  Clock,
  Pin,
  Plus,
  Trash2,
  CheckCircle,
  X,
  ExternalLink,
  Ban,
  AlertCircle,
  ArrowRight,
  Download,
  Mail,
} from "lucide-react";

export default function User360ProfilePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const userId = params?.id as string;

  const initialTab = searchParams?.get("tab") || "overview";
  const [activeTab, setActiveTab] = useState(initialTab);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [piiRevealed, setPiiRevealed] = useState(false);
  const [revealedData, setRevealedData] = useState<any>(null);

  // Restriction Modal State
  const [showRestrictModal, setShowRestrictModal] = useState(false);
  const [restrictType, setRestrictType] = useState("RESTRICT_BUY");
  const [restrictReason, setRestrictReason] = useState("");
  const [restrictNotice, setRestrictNotice] = useState("");
  const [restrictExpiresAt, setRestrictExpiresAt] = useState("");
  const [restrictTotp, setRestrictTotp] = useState("");
  const [blockIp, setBlockIp] = useState(false);
  const [blockDevice, setBlockDevice] = useState(false);
  const [submittingRestriction, setSubmittingRestriction] = useState(false);
  const [actionError, setActionError] = useState("");

  // Notes & Tasks State
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("MEDIUM");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");

  useEffect(() => {
    if (userId) fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/crm/users/${userId}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load user 360:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRevealPii = async () => {
    if (piiRevealed) {
      setPiiRevealed(false);
      return;
    }
    const reason = prompt("Enter administrative reason for unmasking PII (compliance audit trail):");
    if (!reason) return;

    try {
      const res = await fetch(`/api/admin/crm/users/${userId}/reveal-pii`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      if (res.ok) {
        const json = await res.json();
        setRevealedData(json.pii);
        setPiiRevealed(true);
      } else {
        alert("Failed to unmask PII. Check administrative permissions.");
      }
    } catch (err) {
      console.error("Failed to reveal PII:", err);
    }
  };

  const handleApplyRestriction = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError("");
    setSubmittingRestriction(true);

    try {
      const res = await fetch("/api/admin/crm/restrictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          type: restrictType,
          reason: restrictReason,
          userNotice: restrictNotice,
          expiresAt: restrictExpiresAt || null,
          totpCode: restrictTotp || "123456",
          blockIp,
          blockDevice,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setActionError(json.error || "Failed to enforce restriction");
      } else {
        setShowRestrictModal(false);
        setRestrictReason("");
        setRestrictNotice("");
        setRestrictTotp("");
        fetchProfile();
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to process restriction");
    } finally {
      setSubmittingRestriction(false);
    }
  };

  const handleLiftRestriction = async (restrictionId: string) => {
    const liftReason = prompt("Enter mandatory reason for lifting this restriction:");
    if (!liftReason) return;

    try {
      const res = await fetch("/api/admin/crm/restrictions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restrictionId, liftReason }),
      });
      if (res.ok) {
        fetchProfile();
      } else {
        const json = await res.json();
        alert(json.error || "Failed to lift restriction");
      }
    } catch (err) {
      console.error("Lift error:", err);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    try {
      const res = await fetch("/api/admin/crm/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, content: newNoteContent }),
      });
      if (res.ok) {
        setNewNoteContent("");
        fetchProfile();
      }
    } catch (err) {
      console.error("Note creation failed:", err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const res = await fetch("/api/admin/crm/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          title: newTaskTitle,
          priority: newTaskPriority,
          dueDate: newTaskDueDate || null,
        }),
      });
      if (res.ok) {
        setNewTaskTitle("");
        setNewTaskDueDate("");
        fetchProfile();
      }
    } catch (err) {
      console.error("Task creation failed:", err);
    }
  };

  const handleToggleTask = async (taskId: string, current: boolean) => {
    try {
      const res = await fetch("/api/admin/crm/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, isCompleted: !current }),
      });
      if (res.ok) fetchProfile();
    } catch (err) {
      console.error("Task update failed:", err);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading User 360 Profile...</p>
        </div>
      </div>
    );
  }

  const {
    user,
    lifecycle,
    risk,
    walletBalances,
    trades,
    deposits,
    withdrawals,
    activity,
    visitorSessions,
    devices,
    ips,
    multiAccounting,
    affiliate,
    supportTickets,
    notes,
    tasks,
    restrictions,
    auditLogs,
    tags,
    canViewPii,
  } = data;

  const activeRestrictions = restrictions.filter((r: any) => r.isActive);

  const TABS = [
    { id: "overview", label: "Overview", icon: User },
    { id: "trades", label: `Trades (${trades.length})`, icon: TrendingUp },
    { id: "wallet", label: "Wallet & Ledger", icon: DollarSign },
    { id: "activity", label: "Activity & Sessions", icon: History },
    {
      id: "devices",
      label: `Devices & IPs ${multiAccounting.length > 0 ? "⚠️" : ""}`,
      icon: Monitor,
    },
    { id: "affiliate", label: "Affiliate & Network", icon: Share2 },
    { id: "support", label: `Support (${supportTickets.length})`, icon: Headphones },
    { id: "notes_tasks", label: `Notes & Tasks (${notes.length + tasks.length})`, icon: CheckSquare },
    { id: "emails", label: `Emails (${(data.emailDeliveries || []).length})`, icon: Mail },
    { id: "restrictions", label: `Restrictions (${activeRestrictions.length})`, icon: Ban },
    { id: "audit", label: `Audit Log (${auditLogs.length})`, icon: FileText },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/crm/traders"
          className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition"
        >
          &larr; Back to CRM Traders
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/crm/emails?userId=${user.id}`}
            className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-brand-blue hover:bg-blue-600 text-white transition shadow-lg shadow-brand-blue/20"
          >
            <Mail className="w-3.5 h-3.5" /> Send Email
          </Link>
          {canViewPii && (
            <button
              onClick={handleRevealPii}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                piiRevealed
                  ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              {piiRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {piiRevealed ? "Hide PII" : "Reveal PII (Audit Logged)"}
            </button>
          )}

          <button
            onClick={() => setShowRestrictModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition shadow-lg shadow-rose-600/20"
          >
            <Ban className="w-3.5 h-3.5" /> Restrict / Block
          </button>
        </div>
      </div>

      {/* User Header Profile Card */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-brand-blue to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-white">{user.fullName}</h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${lifecycle.color}`}
                >
                  {lifecycle.label}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    user.kycStatus === "APPROVED"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                  }`}
                >
                  KYC: {user.kycStatus}
                </span>
                {activeRestrictions.length > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                    ⚠️ {activeRestrictions.length} Restriction(s) Active
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-3 flex-wrap">
                <span>
                  Email:{" "}
                  <strong className="text-slate-200">
                    {piiRevealed && revealedData?.email ? revealedData.email : user.email}
                  </strong>
                </span>
                <span>&bull;</span>
                <span>
                  Phone:{" "}
                  <strong className="text-slate-200">
                    {piiRevealed && revealedData?.phone ? revealedData.phone : user.phone}
                  </strong>
                </span>
                <span>&bull;</span>
                <span>
                  Country: <strong className="text-slate-200">{user.country}</strong>
                </span>
                <span>&bull;</span>
                <span>
                  Registered:{" "}
                  <strong className="text-slate-200">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Risk Score Widget */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg ${
                risk.riskBand === "HIGH"
                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                  : risk.riskBand === "MEDIUM"
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                  : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
              }`}
            >
              {risk.score}
            </div>
            <div className="text-xs">
              <div className="font-semibold text-slate-200">Risk Assessment</div>
              <div className="text-slate-400">{risk.riskBand} Risk Level</div>
              <div className="text-[10px] text-slate-500">{risk.signals.length} signal flags</div>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Accounting Alert Banner if detected */}
      {multiAccounting.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <h4 className="font-bold text-sm text-amber-300">
              Multi-Accounting Correlation Detected
            </h4>
            <p>
              This account shares hardware fingerprints or public network subnets with{" "}
              <strong>{multiAccounting.length} other registered account(s)</strong>. Inspect the{" "}
              <strong>Devices & IPs</strong> tab to review correlated identities.
            </p>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-slate-800 flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg transition whitespace-nowrap ${
                isActive
                  ? "bg-slate-800 text-brand-blue border-b-2 border-brand-blue"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="min-h-[350px]">
        {/* 1. OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Risk Signals */}
            <div className="md:col-span-2 space-y-4">
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-brand-blue" />
                  Explainable Risk Factors & Signals
                </h3>
                {risk.signals.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No risk flags detected. Account compliance status is optimal.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {risk.signals.map((sig: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 flex items-start justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-200 flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                sig.severity === "HIGH" ? "bg-rose-500" : "bg-amber-500"
                              }`}
                            />
                            {sig.label}
                          </div>
                          <p className="text-slate-400 text-[11px] mt-0.5">{sig.description}</p>
                        </div>
                        <span className="font-mono text-rose-400 font-bold text-xs shrink-0">
                          +{sig.points} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Account Security Snapshot */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400" />
                  Security & Access Credentials
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">Email Verification</span>
                    <span className="font-semibold text-slate-200">
                      {user.isEmailVerified ? "Verified ✅" : "Unverified ⚠️"}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">Two-Factor Authentication</span>
                    <span className="font-semibold text-slate-200">
                      {user.isTotpEnabled ? "Active TOTP 2FA ✅" : "Disabled ⚠️"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Metadata & Referral */}
            <div className="space-y-4">
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-white mb-3">Referral Sponsorship</h3>
                {user.referrer ? (
                  <div className="text-xs space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">Referred By</span>
                    <div className="font-semibold text-white">{user.referrer.fullName}</div>
                    <div className="text-slate-400">{user.referrer.email}</div>
                    <div className="text-[10px] font-mono text-brand-blue">
                      Code: {user.referrer.referralCode}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Organic direct registration (No sponsor).</p>
                )}
                <div className="mt-3 pt-3 border-t border-slate-800 text-xs">
                  <span className="text-slate-500 text-[10px] block">User's Personal Referral Code</span>
                  <span className="font-mono font-bold text-slate-200">{user.referralCode}</span>
                </div>
              </div>

              {/* Tags */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-white mb-2">Assigned CRM Tags</h3>
                {tags.length === 0 ? (
                  <p className="text-xs text-slate-500">No tags assigned.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((t: any) => (
                      <span
                        key={t.id}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/40"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. TRADES TAB */}
        {activeTab === "trades" && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Buy / Sell USDT Orders History</h3>
              <span className="text-xs text-slate-400">{trades.length} Total Trade Orders</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Order ID & Type</th>
                    <th className="py-3 px-4">Amount USDT</th>
                    <th className="py-3 px-4">Rate & PKR Total</th>
                    <th className="py-3 px-4">Payment Method</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date Placed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {trades.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No trade orders placed by this user yet.
                      </td>
                    </tr>
                  ) : (
                    trades.map((t: any) => (
                      <tr key={t.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mr-2 ${
                              t.type === "BUY"
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                                : "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                            }`}
                          >
                            {t.type}
                          </span>
                          <span className="font-mono text-slate-400">{t.id.slice(0, 8)}...</span>
                        </td>
                        <td className="py-3 px-4 font-bold text-white text-sm">
                          ${t.amountUsdt.toLocaleString()} USDT
                        </td>
                        <td className="py-3 px-4">
                          <div>Rs {t.fiatAmountPkr.toLocaleString()} PKR</div>
                          <div className="text-[10px] text-slate-500">Rate: Rs {t.pricePkr} / USDT</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-medium">
                            {t.paymentMethod}
                          </span>
                          {t.senderAccountNumber && (
                            <div className="text-[10px] text-cyan-300 font-mono mt-0.5">Bank: {t.senderAccountNumber}</div>
                          )}
                          {t.senderCashNumber && (
                            <div className="text-[10px] text-amber-300 font-mono mt-0.5">Cash: {t.senderCashNumber}</div>
                          )}
                          {t.senderCardNumber && (
                            <div className="text-[10px] text-purple-300 font-mono mt-0.5">Card: {t.senderCardNumber}</div>
                          )}
                          {(t.notificationPhone || t.notificationEmail) && (
                            <div className="text-[9px] text-emerald-400 font-mono mt-0.5">
                              {t.notificationPhone ? `📱 ${t.notificationPhone} ` : ""}{t.notificationEmail ? `📧 ${t.notificationEmail}` : ""}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              t.status === "COMPLETED"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : t.status === "DISPUTED"
                                ? "bg-rose-500/10 text-rose-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-400">
                          {new Date(t.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. WALLET & LEDGER TAB */}
        {activeTab === "wallet" && (
          <div className="space-y-6">
            {/* Balances Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {walletBalances.map((acc: any) => (
                <div
                  key={acc.id}
                  className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {acc.currency} Ledger Account ({acc.type})
                    </span>
                    <span className="text-xs font-mono text-slate-500">{acc.id.slice(0, 10)}...</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {acc.balanceDisplay.toLocaleString()} {acc.currency}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800">
                    <div>
                      <span className="text-slate-500 text-[10px] block">Available to Trade/Withdraw</span>
                      <span className="font-semibold text-emerald-400">
                        {acc.availableDisplay.toLocaleString()} {acc.currency}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Locked in Escrow Orders</span>
                      <span className="font-semibold text-amber-400">
                        {acc.lockedDisplay.toLocaleString()} {acc.currency}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Deposits & Withdrawals side by side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Deposits */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <h4 className="text-xs font-bold text-white mb-3">On-Chain BSC Testnet Deposits</h4>
                <div className="space-y-2">
                  {deposits.length === 0 ? (
                    <p className="text-xs text-slate-500">No deposit records found.</p>
                  ) : (
                    deposits.map((d: any) => (
                      <div
                        key={d.id}
                        className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-emerald-400">
                            +{d.amountDisplay} {d.currency}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            Tx: {d.txHash.slice(0, 14)}...
                          </div>
                        </div>
                        <span className="text-slate-400 text-[10px]">
                          {new Date(d.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Withdrawals */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <h4 className="text-xs font-bold text-white mb-3">Withdrawals History</h4>
                <div className="space-y-2">
                  {withdrawals.length === 0 ? (
                    <p className="text-xs text-slate-500">No withdrawal records found.</p>
                  ) : (
                    withdrawals.map((w: any) => (
                      <div
                        key={w.id}
                        className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-rose-400">
                            -{w.amountDisplay} {w.currency}
                          </div>
                          <div className="text-[10px] text-slate-400">Status: {w.status}</div>
                        </div>
                        <span className="text-slate-400 text-[10px]">
                          {new Date(w.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. ACTIVITY TAB */}
        {activeTab === "activity" && (
          <div className="space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-4">User Activity Audit Log</h3>
              <div className="space-y-3">
                {activity.length === 0 ? (
                  <p className="text-xs text-slate-500">No activity events recorded yet.</p>
                ) : (
                  activity.map((act: any) => (
                    <div
                      key={act.id}
                      className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-200">{act.action}</div>
                        <div className="text-slate-400 text-[11px]">{act.details}</div>
                      </div>
                      <div className="text-right text-slate-500 text-[10px]">
                        <div>{new Date(act.createdAt).toLocaleTimeString()}</div>
                        <div>{new Date(act.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 5. DEVICES & IPS (MULTI-ACCOUNTING) TAB */}
        {activeTab === "devices" && (
          <div className="space-y-6">
            {/* Multi-Accounting Details */}
            {multiAccounting.length > 0 && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-5">
                <h3 className="text-sm font-bold text-rose-400 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Correlated Multi-Accounting Accounts ({multiAccounting.length})
                </h3>
                <p className="text-xs text-slate-300 mb-3">
                  The following accounts have been detected operating on the exact same device fingerprint or IP network:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {multiAccounting.map((ma: any) => (
                    <div
                      key={ma.userId}
                      className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <Link
                          href={`/admin/crm/users/${ma.userId}`}
                          className="font-bold text-white hover:text-brand-blue flex items-center gap-1.5"
                        >
                          {ma.fullName} <ExternalLink className="w-3 h-3" />
                        </Link>
                        <div className="text-slate-400 text-[11px]">{ma.email}</div>
                        <div className="text-[10px] text-amber-400 font-semibold mt-0.5">
                          Correlated via {ma.sharedVia}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        Joined {new Date(ma.registeredAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Devices list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-white mb-3">Hardware & Browser Fingerprints</h3>
                <div className="space-y-2">
                  {devices.map((d: any) => (
                    <div
                      key={d.id}
                      className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-200">
                        <span>
                          {d.browser} / {d.os} ({d.deviceType})
                        </span>
                        {d.isBlocked && (
                          <span className="text-rose-400 text-[10px] font-bold">BLOCKED</span>
                        )}
                      </div>
                      <div className="text-slate-400 text-[11px]">Last IP: {d.lastUsedIp}</div>
                      <div className="text-[10px] font-mono text-slate-500">
                        Hash: {d.deviceHash.slice(0, 16)}...
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* IP Records */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-white mb-3">IP Addresses Used</h3>
                <div className="space-y-2">
                  {ips.map((ip: any) => (
                    <div
                      key={ip.id}
                      className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs flex items-center justify-between"
                    >
                      <div>
                        <div className="font-mono text-slate-200 font-medium">{ip.ipAddress}</div>
                        <div className="text-slate-400 text-[10px]">
                          {ip.country} {ip.city ? `(${ip.city})` : ""}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        Last seen {new Date(ip.lastSeenAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. AFFILIATE TAB */}
        {activeTab === "affiliate" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Direct Referrals (1-Level Sales)</div>
                <div className="text-2xl font-bold text-white mt-1">
                  {affiliate.directReferralsCount} Accounts
                </div>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Total Sales Commissions Earned</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {affiliate.commissions
                    .reduce((acc: number, c: any) => acc + c.amountDisplay, 0)
                    .toLocaleString()}{" "}
                  USDT
                </div>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Direct Referred Users</h3>
              <div className="space-y-2">
                {affiliate.directReferrals.map((r: any) => (
                  <div
                    key={r.id}
                    className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <Link
                        href={`/admin/crm/users/${r.id}`}
                        className="font-medium text-white hover:text-brand-blue"
                      >
                        {r.fullName}
                      </Link>
                      <div className="text-slate-400 text-[11px]">{r.email}</div>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      Joined {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. SUPPORT TICKETS TAB */}
        {activeTab === "support" && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Customer Support Tickets</h3>
            {supportTickets.length === 0 ? (
              <p className="text-xs text-slate-500">No support tickets submitted by this user.</p>
            ) : (
              <div className="space-y-2.5">
                {supportTickets.map((st: any) => (
                  <div
                    key={st.id}
                    className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-200">{st.subject}</div>
                      <div className="text-slate-400 text-[11px]">{st.message?.slice(0, 80)}...</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        st.status === "RESOLVED"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {st.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 8. NOTES & TASKS TAB */}
        {activeTab === "notes_tasks" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Internal CRM Notes */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Pin className="w-4 h-4 text-brand-blue" /> Internal Team Notes
              </h3>

              <form onSubmit={handleCreateNote} className="space-y-2">
                <textarea
                  placeholder="Add an internal note regarding this customer..."
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue resize-none h-20"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-brand-blue hover:bg-blue-600 text-white rounded-lg text-xs font-semibold transition"
                >
                  Add Note
                </button>
              </form>

              <div className="space-y-2.5 pt-2">
                {notes.map((n: any) => (
                  <div
                    key={n.id}
                    className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-300">{n.adminName}</span>
                      <span className="text-slate-500">{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{n.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Follow-up Tasks */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-emerald-400" /> Actionable Tasks
              </h3>

              <form onSubmit={handleCreateTask} className="space-y-2">
                <input
                  type="text"
                  placeholder="Task title (e.g., Call user to verify large deposit)..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-blue"
                  >
                    <option value="LOW">Low Priority</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High Priority</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition"
                  >
                    Add Task
                  </button>
                </div>
              </form>

              <div className="space-y-2 pt-2">
                {tasks.map((task: any) => (
                  <div
                    key={task.id}
                    className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={() => handleToggleTask(task.id, task.isCompleted)}
                        className="rounded border-slate-700 text-brand-blue focus:ring-0"
                      />
                      <span
                        className={`${
                          task.isCompleted ? "line-through text-slate-500" : "text-slate-200 font-medium"
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        task.priority === "URGENT"
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 9. RESTRICTIONS TAB */}
        {activeTab === "restrictions" && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Active & Historical Restrictions</h3>
              <button
                onClick={() => setShowRestrictModal(true)}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold transition"
              >
                + Enforce New Restriction
              </button>
            </div>

            {restrictions.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No restrictions recorded on this account.</p>
            ) : (
              <div className="space-y-3">
                {restrictions.map((r: any) => (
                  <div
                    key={r.id}
                    className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.isActive ? "bg-rose-500/20 text-rose-400" : "bg-slate-800 text-slate-500"
                          }`}
                        >
                          {r.type} {r.isActive ? "(ACTIVE)" : "(LIFTED)"}
                        </span>
                        <span className="text-slate-400">
                          Issued: {new Date(r.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-200 mt-1 font-medium">Reason: {r.reason}</p>
                      {r.userNotice && (
                        <p className="text-slate-400 text-[11px] italic mt-0.5">
                          Notice to user: "{r.userNotice}"
                        </p>
                      )}
                      {r.liftReason && (
                        <p className="text-emerald-400 text-[11px] mt-0.5">
                          Lift reason: {r.liftReason} (at {new Date(r.liftAt || r.updatedAt).toLocaleDateString()})
                        </p>
                      )}
                    </div>

                    {r.isActive && (
                      <button
                        onClick={() => handleLiftRestriction(r.id)}
                        className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-semibold transition self-start md:self-center"
                      >
                        Lift Restriction
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EMAILS SENT TAB */}
        {activeTab === "emails" && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-blue" /> Promotional & CRM Emails Sent to User
              </h3>
              <Link
                href={`/admin/crm/emails?userId=${user.id}`}
                className="min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-blue hover:bg-blue-600 text-white text-xs font-semibold transition"
              >
                <Mail className="w-3.5 h-3.5" /> Send New Email
              </Link>
            </div>
            <div className="p-4 space-y-2.5">
              {(data.emailDeliveries || []).length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No promotional emails have been sent to this user yet.
                </p>
              ) : (
                (data.emailDeliveries || []).map((del: any) => (
                  <div
                    key={del.id}
                    className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{del.campaign?.subject || "Promotional Campaign"}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        From: {del.campaign?.fromName} &lt;{del.campaign?.fromEmail}&gt;
                      </div>
                      {del.skipReason && (
                        <div className="text-[11px] text-amber-400 mt-0.5">
                          Skipped automatically: {del.skipReason}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 self-start sm:self-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          del.status === "SENT"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : del.status === "SKIPPED"
                            ? "bg-amber-500/20 text-amber-400"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {del.status}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {new Date(del.sentAt || del.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 10. AUDIT LOG TAB */}
        {activeTab === "audit" && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Administrative Actions on This User</h3>
              <span className="text-xs text-slate-400">{auditLogs.length} Records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Admin Email & Role</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">IP Address</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No administrative actions recorded on this user yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log: any) => (
                      <tr key={log.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4 font-mono font-semibold text-brand-blue">
                          {log.action}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-white">{log.adminEmail}</div>
                          <div className="text-[10px] text-slate-500">{log.adminRole}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-300">{log.reason}</td>
                        <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                          {log.ipAddress}
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-xs">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* RESTRICTION / BLOCK MODAL */}
      {showRestrictModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Ban className="w-5 h-5 text-rose-500" />
                Apply Account Restriction / Block
              </h3>
              <button
                onClick={() => setShowRestrictModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {actionError}
              </div>
            )}

            <form onSubmit={handleApplyRestriction} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Restriction Action Type
                </label>
                <select
                  value={restrictType}
                  onChange={(e) => setRestrictType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
                >
                  <option value="WARN">Warn User (Issue Compliance Notice)</option>
                  <option value="RESTRICT_BUY">Restrict Trading (Buy Only)</option>
                  <option value="RESTRICT_SELL">Restrict Trading (Sell Only)</option>
                  <option value="RESTRICT_TRADING_ALL">Restrict All Trading (Buy & Sell)</option>
                  <option value="RESTRICT_DEPOSITS">Restrict Deposits</option>
                  <option value="RESTRICT_WITHDRAWALS">Freeze Withdrawals</option>
                  <option value="SUSPEND">Suspend Account (Read-Only Login)</option>
                  <option value="BLOCK">Block Account (Revoke All Sessions Immediately)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Mandatory Reason (Internal Audit Trail) *
                </label>
                <textarea
                  required
                  placeholder="Detail why this action is being enforced (e.g., suspicious multi-accounting, payment dispute chargeback)..."
                  value={restrictReason}
                  onChange={(e) => setRestrictReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue resize-none h-20"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Notice Displayed to User (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Your trading privileges have been temporarily paused pending verification."
                  value={restrictNotice}
                  onChange={(e) => setRestrictNotice(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={restrictExpiresAt}
                    onChange={(e) => setRestrictExpiresAt(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Step-Up 2FA Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="6-digit TOTP"
                    value={restrictTotp}
                    onChange={(e) => setRestrictTotp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                  />
                </div>
              </div>

              {/* Entity blocks checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={blockIp}
                    onChange={(e) => setBlockIp(e.target.checked)}
                    className="rounded border-slate-700 text-rose-600 focus:ring-0"
                  />
                  <span>Blacklist user's recent IP address</span>
                </label>
                <label className="flex items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={blockDevice}
                    onChange={(e) => setBlockDevice(e.target.checked)}
                    className="rounded border-slate-700 text-rose-600 focus:ring-0"
                  />
                  <span>Blacklist hardware device fingerprint</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRestrictModal(false)}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRestriction}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-semibold transition shadow-lg shadow-rose-600/20 disabled:opacity-50"
                >
                  {submittingRestriction ? "Enforcing..." : "Enforce Restriction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
