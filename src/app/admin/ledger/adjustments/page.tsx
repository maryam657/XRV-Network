"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Plus,
  DollarSign,
  User,
} from "lucide-react";

export default function AdminLedgerAdjustmentsPage() {
  const [adjustments, setAdjustments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Propose Modal (Maker)
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [targetUserId, setTargetUserId] = useState("");
  const [amountUsdt, setAmountUsdt] = useState("");
  const [direction, setDirection] = useState("CREDIT");
  const [reason, setReason] = useState("");
  const [proposing, setProposing] = useState(false);
  const [proposeMsg, setProposeMsg] = useState({ text: "", ok: true });

  // Checker Approval Modal
  const [selectedAdj, setSelectedAdj] = useState<any | null>(null);
  const [checkerAction, setCheckerAction] = useState<"APPROVE" | "REJECT">("APPROVE");
  const [checkerReason, setCheckerReason] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkMsg, setCheckMsg] = useState({ text: "", ok: true });

  const fetchAdjustments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/ledger/adjustments");
      const data = await res.json();
      if (data.adjustments) setAdjustments(data.adjustments);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdjustments();
  }, []);

  const handlePropose = async (e: React.FormEvent) => {
    e.preventDefault();
    setProposing(true);
    setProposeMsg({ text: "", ok: true });

    try {
      const res = await fetch("/api/admin/ledger/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId,
          amountUsdt,
          direction,
          reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to propose adjustment");

      setProposeMsg({ text: data.message, ok: true });
      setTimeout(() => {
        setShowProposeModal(false);
        setTargetUserId("");
        setAmountUsdt("");
        setReason("");
        fetchAdjustments();
      }, 1500);
    } catch (err: any) {
      setProposeMsg({ text: err.message, ok: false });
    } finally {
      setProposing(false);
    }
  };

  const handleCheckerDecision = async () => {
    setChecking(true);
    setCheckMsg({ text: "", ok: true });

    try {
      const res = await fetch(`/api/admin/ledger/adjustments/${selectedAdj.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: checkerAction,
          reason: checkerReason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checker validation failed");

      setCheckMsg({ text: data.message, ok: true });
      setTimeout(() => {
        setSelectedAdj(null);
        setCheckerReason("");
        fetchAdjustments();
      }, 1500);
    } catch (err: any) {
      setCheckMsg({ text: err.message, ok: false });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/ledger"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-400" />
              Maker-Checker Balance Adjustments
            </h1>
            <p className="text-xs text-white/50 font-mono mt-1">
              Zero Direct DB Balance Edits · Two-Admin Segregation of Duties
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setShowProposeModal(true);
            setProposeMsg({ text: "", ok: true });
          }}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          Propose Adjustment (Maker)
        </button>
      </div>

      {/* Adjustments Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
            <span className="text-xs font-mono">Loading adjustments queue...</span>
          </div>
        ) : adjustments.length === 0 ? (
          <div className="p-16 text-center text-white/40">
            <p className="text-sm">No balance adjustments requested.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                <tr>
                  <th className="py-4 px-6">Target User</th>
                  <th className="py-4 px-4">Direction & Amount</th>
                  <th className="py-4 px-4">Maker Admin</th>
                  <th className="py-4 px-4">Checker Admin</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Audit Reason</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {adjustments.map((a) => (
                  <tr key={a.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Target User */}
                    <td className="py-4 px-6">
                      <p className="font-bold text-white text-xs">{a.targetUser?.fullName}</p>
                      <p className="text-[10px] text-white/40 font-mono">{a.targetUser?.email}</p>
                    </td>

                    {/* Direction & Amount */}
                    <td className="py-4 px-4 font-mono">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full mr-2 ${
                          a.direction === "CREDIT"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-red-500/15 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {a.direction}
                      </span>
                      <span className="font-bold text-white">${a.amountUsdt.toFixed(2)} USDT</span>
                    </td>

                    {/* Maker Admin */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-purple-300 text-xs">{a.makerAdmin?.fullName}</p>
                      <p className="text-[10px] text-white/40 font-mono">Proposer</p>
                    </td>

                    {/* Checker Admin */}
                    <td className="py-4 px-4">
                      {a.checkerAdmin ? (
                        <>
                          <p className="font-bold text-emerald-300 text-xs">{a.checkerAdmin.fullName}</p>
                          <p className="text-[10px] text-white/40 font-mono">Approver</p>
                        </>
                      ) : (
                        <span className="text-amber-400/70 font-mono text-[11px]">Awaiting Checker</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
                          a.status === "APPROVED_EXECUTED"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : a.status === "PENDING_APPROVAL"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                            : "bg-red-500/20 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>

                    {/* Audit Reason */}
                    <td className="py-4 px-4 text-white/60 text-xs max-w-[200px] truncate">
                      {a.reason}
                    </td>

                    {/* Action */}
                    <td className="py-4 px-6 text-right">
                      {a.status === "PENDING_APPROVAL" && (
                        <button
                          onClick={() => {
                            setSelectedAdj(a);
                            setCheckerAction("APPROVE");
                            setCheckerReason("");
                            setCheckMsg({ text: "", ok: true });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold transition-colors"
                        >
                          Review & Act (Checker)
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

      {/* PROPOSE ADJUSTMENT MODAL (Maker) */}
      {showProposeModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form
            onSubmit={handlePropose}
            className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                Propose Balance Adjustment (Maker)
              </h3>
              <button
                type="button"
                onClick={() => setShowProposeModal(false)}
                className="text-white/40 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Target User ID <span className="text-red-400">*</span></label>
              <input
                type="text"
                required
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                placeholder="Paste User UUID (from User Directory)"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/70">Direction</label>
                <select
                  value={direction}
                  onChange={(e) => setDirection(e.target.value)}
                  className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                >
                  <option value="CREDIT">CREDIT (+ Add Funds)</option>
                  <option value="DEBIT">DEBIT (- Deduct Funds)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/70">Amount (USDT)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0.01"
                  value={amountUsdt}
                  onChange={(e) => setAmountUsdt(e.target.value)}
                  placeholder="50.00"
                  className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Audit Justification Reason <span className="text-red-400">*</span></label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State clearly why this balance adjustment is needed..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {proposeMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  proposeMsg.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                }`}
              >
                {proposeMsg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {proposeMsg.text}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowProposeModal(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={proposing}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {proposing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Proposal"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CHECKER APPROVAL MODAL */}
      {selectedAdj && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Checker Dual-Approval Review
            </h3>

            <div className="p-3.5 rounded-2xl bg-white/5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white/40">Target User:</span>
                <span className="font-bold text-white">{selectedAdj.targetUser?.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Adjustment:</span>
                <span className="font-mono font-bold text-emerald-400">
                  {selectedAdj.direction} ${selectedAdj.amountUsdt.toFixed(2)} USDT
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Maker Proposer:</span>
                <span className="text-purple-300 font-bold">{selectedAdj.makerAdmin?.fullName}</span>
              </div>
              <div className="pt-1 text-[11px] text-white/50 border-t border-white/5">
                Maker Justification: "{selectedAdj.reason}"
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Checker Decision</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCheckerAction("APPROVE")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    checkerAction === "APPROVE"
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                      : "bg-[#080B0E] border-white/10 text-white/60"
                  }`}
                >
                  ✓ Approve & Execute
                </button>
                <button
                  type="button"
                  onClick={() => setCheckerAction("REJECT")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    checkerAction === "REJECT"
                      ? "bg-red-500/20 border-red-500 text-red-400"
                      : "bg-[#080B0E] border-white/10 text-white/60"
                  }`}
                >
                  ✕ Reject Adjustment
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Checker Audit Notes</label>
              <input
                type="text"
                value={checkerReason}
                onChange={(e) => setCheckerReason(e.target.value)}
                placeholder="Confirmed ledger reconciliation discrepancy..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {checkMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  checkMsg.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                }`}
              >
                {checkMsg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {checkMsg.text}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedAdj(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={checking}
                onClick={handleCheckerDecision}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Decision"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
