"use client";

import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  DollarSign,
  ShieldAlert,
  Percent,
} from "lucide-react";

export default function AdminAffiliatesPage() {
  const [commissions, setCommissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [msg, setMsg] = useState({ text: "", ok: true });

  const fetchCommissions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/affiliates/commissions");
      const data = await res.json();
      if (data.commissions) setCommissions(data.commissions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommissions();
  }, []);

  const handleAction = async (id: string, action: "APPROVE_PAYOUT" | "REVERSE") => {
    const promptReason = prompt(
      `Enter administrative reason for ${action === "APPROVE_PAYOUT" ? "approving" : "reversing"} this commission:`
    );
    if (!promptReason || !promptReason.trim()) return;

    setActionLoadingId(id);
    setMsg({ text: "", ok: true });

    try {
      const res = await fetch(`/api/admin/affiliates/commissions/${id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason: promptReason }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      setMsg({ text: data.message, ok: true });
      fetchCommissions();
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-purple-400" />
          Single-Level Sales Affiliate Program
        </h1>
        <p className="text-xs text-white/50 font-mono mt-1">
          Product Sales-Based Direct Commissions · Escrow Deal Tracking
        </p>
      </div>

      {/* HARD COMPLIANCE BANNER */}
      <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-200 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-bold text-purple-100">Single-Level Sales Affiliate Rule Enforced</p>
          <p className="text-purple-300/80 leading-relaxed">
            Commissions are paid strictly on real, payment-confirmed real estate transactions (property sales, rentals, listing fees). Zero commissions are paid on deposits, account sign-ups, or team recruitment. No multi-level (MLM) cascade is permitted.
          </p>
        </div>
      </div>

      {msg.text && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
            msg.ok ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-red-500/10 text-red-400 border border-red-500/30"
          }`}
        >
          {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {msg.text}
        </div>
      )}

      {/* Commissions Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
            <span className="text-xs font-mono">Loading affiliate commissions...</span>
          </div>
        ) : commissions.length === 0 ? (
          <div className="p-16 text-center text-white/40">
            <p className="text-sm">No sales affiliate commissions recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                <tr>
                  <th className="py-4 px-6">Affiliate Partner</th>
                  <th className="py-4 px-4">Direct Buyer (Source)</th>
                  <th className="py-4 px-4">Deal Reference</th>
                  <th className="py-4 px-4 text-right">Deal Value</th>
                  <th className="py-4 px-4 text-right">Commission (USDT)</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {commissions.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Affiliate Partner */}
                    <td className="py-4 px-6 font-sans">
                      <p className="font-bold text-white text-xs">{c.affiliate?.fullName}</p>
                      <p className="text-[10px] text-purple-400 font-mono">{c.affiliate?.referralCode}</p>
                    </td>

                    {/* Source User */}
                    <td className="py-4 px-4 font-sans">
                      <p className="font-bold text-white/80 text-xs">{c.sourceUser?.fullName}</p>
                      <p className="text-[10px] text-white/40 font-mono">{c.sourceUser?.email}</p>
                    </td>

                    {/* Deal Reference */}
                    <td className="py-4 px-4 font-mono text-xs">
                      #{c.deal?.dealNumber}
                      <p className="text-[10px] text-white/40 truncate max-w-[150px] font-sans">
                        {c.deal?.property?.title}
                      </p>
                    </td>

                    {/* Deal Value */}
                    <td className="py-4 px-4 text-right font-bold text-white">
                      ${c.dealValueUsdt?.toLocaleString()} USDT
                    </td>

                    {/* Commission */}
                    <td className="py-4 px-4 text-right font-bold text-emerald-400 text-xs">
                      ${c.commissionUsdt.toFixed(2)} USDT
                      <p className="text-[10px] text-white/40 font-normal">
                        ({(c.commissionRate * 100).toFixed(1)}%)
                      </p>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          c.isReversed
                            ? "bg-red-500/20 text-red-400 border border-red-500/30"
                            : c.isPaid
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                        }`}
                      >
                        {c.isReversed ? "REVERSED" : c.isPaid ? "PAID" : "PENDING"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right font-sans">
                      <div className="flex items-center justify-end gap-1.5">
                        {!c.isPaid && !c.isReversed && (
                          <button
                            onClick={() => handleAction(c.id, "APPROVE_PAYOUT")}
                            disabled={actionLoadingId === c.id}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-bold transition-colors"
                          >
                            Approve
                          </button>
                        )}
                        {!c.isReversed && (
                          <button
                            onClick={() => handleAction(c.id, "REVERSE")}
                            disabled={actionLoadingId === c.id}
                            className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold transition-colors"
                          >
                            Reverse
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
