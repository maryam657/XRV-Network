"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Lock,
  Pause,
  Play,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Kill Switch state
  const [killSwitches, setKillSwitches] = useState<any | null>(null);
  const [activeSwitchModal, setActiveSwitchModal] = useState<{
    key: string;
    label: string;
    currentValue: boolean;
  } | null>(null);
  const [typeConfirm, setTypeConfirm] = useState("");
  const [switchReason, setSwitchReason] = useState("");
  const [switchSubmitting, setSwitchSubmitting] = useState(false);
  const [switchMsg, setSwitchMsg] = useState({ text: "", ok: true });

  // Withdrawal Decision Modal
  const [selectedWd, setSelectedWd] = useState<any | null>(null);
  const [decision, setDecision] = useState<"APPROVE" | "REJECT">("APPROVE");
  const [decisionReason, setDecisionReason] = useState("");
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);
  const [decisionMsg, setDecisionMsg] = useState({ text: "", ok: true });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [wdRes, ksRes] = await Promise.all([
        fetch(`/api/admin/withdrawals?status=${statusFilter}`),
        fetch("/api/admin/system/kill-switches"),
      ]);
      const wdData = await wdRes.json();
      const ksData = await ksRes.json();

      if (wdData.withdrawals) setWithdrawals(wdData.withdrawals);
      if (ksData.killSwitches) setKillSwitches(ksData.killSwitches);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleToggleKillSwitch = async () => {
    if (!activeSwitchModal) return;
    if (typeConfirm !== "CONFIRM") {
      setSwitchMsg({ text: "Please type CONFIRM exactly to proceed.", ok: false });
      return;
    }
    if (!switchReason.trim()) {
      setSwitchMsg({ text: "A justification reason is required for audit logging.", ok: false });
      return;
    }

    setSwitchSubmitting(true);
    setSwitchMsg({ text: "", ok: true });

    try {
      const res = await fetch("/api/admin/system/kill-switches", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: activeSwitchModal.key,
          value: !activeSwitchModal.currentValue,
          reason: switchReason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kill switch operation failed");

      setSwitchMsg({ text: data.message, ok: true });
      setTimeout(() => {
        setActiveSwitchModal(null);
        setTypeConfirm("");
        setSwitchReason("");
        fetchData();
      }, 1500);
    } catch (err: any) {
      setSwitchMsg({ text: err.message, ok: false });
    } finally {
      setSwitchSubmitting(false);
    }
  };

  const handleExecuteWithdrawalDecision = async () => {
    if (!selectedWd) return;
    if (!decisionReason.trim()) {
      setDecisionMsg({ text: "Please provide an administrative reason.", ok: false });
      return;
    }

    setDecisionSubmitting(true);
    setDecisionMsg({ text: "", ok: true });

    try {
      const endpoint =
        decision === "APPROVE"
          ? `/api/admin/withdrawals/${selectedWd.id}/approve`
          : `/api/admin/withdrawals/${selectedWd.id}/reject`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: decisionReason }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Decision failed");

      setDecisionMsg({ text: data.message, ok: true });
      setTimeout(() => {
        setSelectedWd(null);
        setDecisionReason("");
        fetchData();
      }, 1500);
    } catch (err: any) {
      setDecisionMsg({ text: err.message, ok: false });
    } finally {
      setDecisionSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ArrowUpRight className="w-6 h-6 text-purple-400" />
            Withdrawals & Emergency Kill Switches
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Tier 1-3 Approvals (Auto / Single / Maker-Checker) & Global Emergency Circuit Breakers
          </p>
        </div>
      </div>

      {/* EMERGENCY GLOBAL KILL SWITCHES CONSOLE */}
      <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <h2 className="text-sm font-bold text-white">Emergency Kill Switches & Circuit Breakers</h2>
          </div>
          <span className="text-[10px] font-mono text-white/40">Requires Type-to-Confirm</span>
        </div>

        {killSwitches && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Withdrawals Pause */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                killSwitches.withdrawalsPaused
                  ? "bg-red-500/10 border-red-500/40 text-red-200"
                  : "bg-white/5 border-white/5 text-white/70"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold">Withdrawals</span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    killSwitches.withdrawalsPaused
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-emerald-500/20 text-emerald-400"
                  }`}
                >
                  {killSwitches.withdrawalsPaused ? "PAUSED" : "ACTIVE"}
                </span>
              </div>
              <p className="text-[11px] text-white/40 mb-3 leading-relaxed">
                Blocks all user and admin withdrawal executions globally.
              </p>
              <button
                onClick={() => {
                  setActiveSwitchModal({
                    key: "withdrawalsPaused",
                    label: "Withdrawals Emergency Pause",
                    currentValue: killSwitches.withdrawalsPaused,
                  });
                  setSwitchMsg({ text: "", ok: true });
                }}
                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  killSwitches.withdrawalsPaused
                    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
                    : "bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
                }`}
              >
                {killSwitches.withdrawalsPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {killSwitches.withdrawalsPaused ? "Resume Withdrawals" : "Engage Pause"}
              </button>
            </div>

            {/* Deposits Pause */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                killSwitches.depositsPaused
                  ? "bg-red-500/10 border-red-500/40 text-red-200"
                  : "bg-white/5 border-white/5 text-white/70"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold">On-chain Deposits</span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    killSwitches.depositsPaused
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-emerald-500/20 text-emerald-400"
                  }`}
                >
                  {killSwitches.depositsPaused ? "PAUSED" : "ACTIVE"}
                </span>
              </div>
              <p className="text-[11px] text-white/40 mb-3 leading-relaxed">
                Halts automatic on-chain BSC listener credit indexing.
              </p>
              <button
                onClick={() => {
                  setActiveSwitchModal({
                    key: "depositsPaused",
                    label: "Deposits Indexing Pause",
                    currentValue: killSwitches.depositsPaused,
                  });
                  setSwitchMsg({ text: "", ok: true });
                }}
                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  killSwitches.depositsPaused
                    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
                    : "bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
                }`}
              >
                {killSwitches.depositsPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {killSwitches.depositsPaused ? "Resume Deposits" : "Engage Pause"}
              </button>
            </div>

            {/* P2P Orders Pause */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                killSwitches.tradeOrdersPaused
                  ? "bg-red-500/10 border-red-500/40 text-red-200"
                  : "bg-white/5 border-white/5 text-white/70"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold">P2P Buy/Sell</span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    killSwitches.tradeOrdersPaused
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-emerald-500/20 text-emerald-400"
                  }`}
                >
                  {killSwitches.tradeOrdersPaused ? "PAUSED" : "ACTIVE"}
                </span>
              </div>
              <p className="text-[11px] text-white/40 mb-3 leading-relaxed">
                Disables quote generation and new order creations.
              </p>
              <button
                onClick={() => {
                  setActiveSwitchModal({
                    key: "tradeOrdersPaused",
                    label: "P2P Buy/Sell Trading Pause",
                    currentValue: killSwitches.tradeOrdersPaused,
                  });
                  setSwitchMsg({ text: "", ok: true });
                }}
                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  killSwitches.tradeOrdersPaused
                    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
                    : "bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
                }`}
              >
                {killSwitches.tradeOrdersPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {killSwitches.tradeOrdersPaused ? "Resume P2P" : "Engage Pause"}
              </button>
            </div>

            {/* Maintenance Mode */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                killSwitches.maintenanceMode
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-200"
                  : "bg-white/5 border-white/5 text-white/70"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold">Maintenance Mode</span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    killSwitches.maintenanceMode
                      ? "bg-amber-400 text-black font-extrabold animate-pulse"
                      : "bg-emerald-500/20 text-emerald-400"
                  }`}
                >
                  {killSwitches.maintenanceMode ? "ENABLED" : "OFF"}
                </span>
              </div>
              <p className="text-[11px] text-white/40 mb-3 leading-relaxed">
                Renders site maintenance screen for all standard public traffic.
              </p>
              <button
                onClick={() => {
                  setActiveSwitchModal({
                    key: "maintenanceMode",
                    label: "System Maintenance Mode",
                    currentValue: killSwitches.maintenanceMode,
                  });
                  setSwitchMsg({ text: "", ok: true });
                }}
                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  killSwitches.maintenanceMode
                    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
                    : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30"
                }`}
              >
                {killSwitches.maintenanceMode ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                {killSwitches.maintenanceMode ? "Disable Maintenance" : "Enable Maintenance"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TIERED WITHDRAWALS APPROVAL QUEUE */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Withdrawal Verification Queue</span>
            <span className="text-xs text-white/40 font-mono font-normal">
              ({withdrawals.length} request{withdrawals.length === 1 ? "" : "s"})
            </span>
          </h2>

          <div className="flex gap-2">
            {["ALL", "PENDING_REVIEW", "PENDING_MAKER_CHECKER", "APPROVED", "REJECTED"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                  statusFilter === st
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-[#141920] border border-white/5 text-white/60 hover:text-white"
                }`}
              >
                {st.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-16 flex justify-center items-center text-white/40">
              <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
              <span className="text-xs font-mono">Loading withdrawal requests...</span>
            </div>
          ) : withdrawals.length === 0 ? (
            <div className="p-16 text-center text-white/40">
              <p className="text-sm">No withdrawal requests found matching status.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                  <tr>
                    <th className="py-4 px-6">User & Destination</th>
                    <th className="py-4 px-4 text-right">Amount (USDT)</th>
                    <th className="py-4 px-4">Approval Tier</th>
                    <th className="py-4 px-4">Status</th>
                    <th className="py-4 px-4">Requested At</th>
                    <th className="py-4 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* User & Destination */}
                      <td className="py-4 px-6">
                        <p className="font-bold text-white text-xs">{w.user?.fullName}</p>
                        <p className="text-[10px] text-white/40 font-mono">{w.user?.email}</p>
                        <p className="text-[10px] text-purple-400 font-mono mt-0.5">
                          Dest: {w.destinationAddr}
                        </p>
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-4 text-right font-mono font-bold text-white text-xs">
                        ${w.amountUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT
                        <p className="text-[10px] text-white/40 font-normal">
                          Fee: ${w.feeUsdt.toFixed(2)} USDT
                        </p>
                      </td>

                      {/* Approval Tier */}
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            w.tier === "TIER_3_DUAL_MAKER_CHECKER"
                              ? "bg-red-500/20 text-red-400 border border-red-500/30"
                              : w.tier === "TIER_2_SINGLE_ADMIN"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          }`}
                        >
                          {w.tier === "TIER_3_DUAL_MAKER_CHECKER"
                            ? "Tier 3: Maker-Checker (>5k)"
                            : w.tier === "TIER_2_SINGLE_ADMIN"
                            ? "Tier 2: Single Admin"
                            : "Tier 1: Small"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
                            w.status === "APPROVED"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : w.status === "PENDING_MAKER_CHECKER"
                              ? "bg-purple-500/20 text-purple-300 border border-purple-500/40 animate-pulse"
                              : w.status === "PENDING_REVIEW"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {w.status}
                        </span>
                      </td>

                      {/* Requested At */}
                      <td className="py-4 px-4 font-mono text-white/50 text-[11px]">
                        {new Date(w.createdAt).toLocaleString()}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-6 text-right">
                        {["PENDING_REVIEW", "PENDING_MAKER_CHECKER"].includes(w.status) && (
                          <button
                            onClick={() => {
                              setSelectedWd(w);
                              setDecision("APPROVE");
                              setDecisionReason("");
                              setDecisionMsg({ text: "", ok: true });
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold transition-colors"
                          >
                            Review & Approve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* KILL SWITCH TYPE-TO-CONFIRM MODAL */}
      {activeSwitchModal && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#12161C] border border-red-500/40 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-400" />
              {activeSwitchModal.label}
            </h3>

            <p className="text-xs text-white/70 leading-relaxed">
              You are about to {activeSwitchModal.currentValue ? "DISENGAGE" : "ENGAGE"} a high-impact global circuit breaker. To prevent accidental disruption, type <code className="text-amber-400 font-bold font-mono">CONFIRM</code> below.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Type CONFIRM to authorize</label>
              <input
                type="text"
                value={typeConfirm}
                onChange={(e) => setTypeConfirm(e.target.value)}
                placeholder="CONFIRM"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase tracking-widest focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Administrative Justification <span className="text-red-400">*</span></label>
              <textarea
                rows={3}
                required
                value={switchReason}
                onChange={(e) => setSwitchReason(e.target.value)}
                placeholder="Audit explanation for toggling this switch..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {switchMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  switchMsg.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                }`}
              >
                {switchMsg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {switchMsg.text}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveSwitchModal(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={switchSubmitting || typeConfirm !== "CONFIRM" || !switchReason.trim()}
                onClick={handleToggleKillSwitch}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {switchSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Emergency State"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WITHDRAWAL DECISION MODAL */}
      {selectedWd && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-400" />
              Withdrawal Authorization Review
            </h3>

            <div className="p-3.5 rounded-2xl bg-white/5 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-white/40">User:</span>
                <span className="text-white font-bold">{selectedWd.user?.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Amount:</span>
                <span className="text-emerald-400 font-bold">${selectedWd.amountUsdt.toFixed(2)} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Destination:</span>
                <span className="text-purple-300 font-bold">{selectedWd.destinationAddr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Security Tier:</span>
                <span className="text-amber-400 font-bold">{selectedWd.tier}</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Decision</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDecision("APPROVE")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    decision === "APPROVE"
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                      : "bg-[#080B0E] border-white/10 text-white/60"
                  }`}
                >
                  ✓ Approve Withdrawal
                </button>
                <button
                  type="button"
                  onClick={() => setDecision("REJECT")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    decision === "REJECT"
                      ? "bg-red-500/20 border-red-500 text-red-400"
                      : "bg-[#080B0E] border-white/10 text-white/60"
                  }`}
                >
                  ✕ Reject & Refund
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">
                Administrative Reason <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                placeholder="Compliance confirmation notes for audit trail..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {decisionMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  decisionMsg.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                }`}
              >
                {decisionMsg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {decisionMsg.text}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedWd(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={decisionSubmitting || !decisionReason.trim()}
                onClick={handleExecuteWithdrawalDecision}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {decisionSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Authorization"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
