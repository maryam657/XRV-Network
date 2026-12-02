"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Scale,
  DollarSign,
  Loader2,
  Clock,
  ShieldAlert,
} from "lucide-react";

export default function AdminDealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Dispute / Resolution Modal
  const [selectedDeal, setSelectedDeal] = useState<any | null>(null);
  const [resolutionType, setResolutionType] = useState<"COMPLETE" | "REFUND" | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  const fetchDeals = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/deals?status=${statusFilter}`);
      const data = await res.json();
      if (data.deals) setDeals(data.deals);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, [statusFilter]);

  const handleResolveDeal = async () => {
    if (!reason.trim()) {
      setMsg({ text: "A detailed administrative justification is strictly required.", ok: false });
      return;
    }

    setSubmitting(true);
    setMsg({ text: "", ok: true });

    try {
      const res = await fetch(`/api/admin/deals/${selectedDeal.id}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resolution: resolutionType,
          reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resolve deal");

      setMsg({ text: data.message || "Deal successfully resolved.", ok: true });

      setTimeout(() => {
        setSelectedDeal(null);
        setResolutionType(null);
        setReason("");
        fetchDeals();
      }, 1500);
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/properties"
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-purple-400" />
            Deal Escrow & Dispute Resolution
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Real Estate Settlement Timeline, Buyer-Seller Escrow, and Commission Audit
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#12161C] border border-white/5 flex gap-2 overflow-x-auto">
        {["ALL", "ESCROW_FUNDED", "DISPUTED", "DEAL_COMPLETED", "CANCELLED_REFUNDED"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all ${
              statusFilter === st
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                : "bg-[#080B0E] border border-white/10 text-white/60 hover:text-white"
            }`}
          >
            {st.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Deals Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
            <span className="text-xs font-mono">Loading escrow deals...</span>
          </div>
        ) : deals.length === 0 ? (
          <div className="p-16 text-center text-white/40">
            <p className="text-sm">No escrow deals found matching filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                <tr>
                  <th className="py-4 px-6">Deal Reference</th>
                  <th className="py-4 px-4">Property</th>
                  <th className="py-4 px-4">Buyer & Seller</th>
                  <th className="py-4 px-4 text-right">Agreed Value</th>
                  <th className="py-4 px-4">Escrow Status</th>
                  <th className="py-4 px-4">Commissions</th>
                  <th className="py-4 px-6 text-right">Resolution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {deals.map((d) => (
                  <tr key={d.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Deal Reference */}
                    <td className="py-4 px-6 font-mono font-bold text-white">
                      #{d.dealNumber}
                      <p className="text-[10px] text-white/40 font-normal">
                        {new Date(d.createdAt).toLocaleDateString()}
                      </p>
                    </td>

                    {/* Property */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-white max-w-[200px] truncate">
                        {d.property?.title}
                      </p>
                      <p className="text-[10px] text-white/40 font-mono">
                        {d.property?.locationCity}
                      </p>
                    </td>

                    {/* Buyer & Seller */}
                    <td className="py-4 px-4">
                      <p className="text-white/80">
                        <span className="text-white/40 font-mono">Buyer:</span> {d.buyer?.fullName}
                      </p>
                      <p className="text-white/80">
                        <span className="text-white/40 font-mono">Seller:</span> {d.seller?.fullName}
                      </p>
                    </td>

                    {/* Agreed Value */}
                    <td className="py-4 px-4 text-right font-mono font-bold text-emerald-400">
                      ${d.agreedPriceDisplay?.toLocaleString()} USDT
                      <p className="text-[10px] text-white/40 font-normal">
                        Fee: ${d.platformFeeDisplay?.toLocaleString()} USDT
                      </p>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
                          d.status === "DEAL_COMPLETED"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : d.status === "DISPUTED"
                            ? "bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse"
                            : d.status === "ESCROW_FUNDED"
                            ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                            : "bg-white/5 text-white/50"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>

                    {/* Commissions */}
                    <td className="py-4 px-4 font-mono">
                      {d.commissions?.length > 0 ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300">
                          {d.commissions[0].isReversed
                            ? "Reversed"
                            : d.commissions[0].isPaid
                            ? "Paid"
                            : "Pending"}
                        </span>
                      ) : (
                        <span className="text-white/30 text-[10px]">None</span>
                      )}
                    </td>

                    {/* Resolution Actions */}
                    <td className="py-4 px-6 text-right">
                      {["ESCROW_FUNDED", "DISPUTED", "INSPECTION_PERIOD"].includes(d.status) && (
                        <button
                          onClick={() => {
                            setSelectedDeal(d);
                            setResolutionType("COMPLETE");
                            setReason("");
                            setMsg({ text: "", ok: true });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold transition-colors"
                        >
                          Resolve Escrow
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

      {/* DISPUTE & ESCROW SETTLEMENT MODAL */}
      {selectedDeal && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-purple-400" />
                Administrative Escrow Settlement
              </h3>
              <button
                onClick={() => setSelectedDeal(null)}
                className="text-white/40 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white/40">Deal Reference:</span>
                <span className="font-mono font-bold text-white">#{selectedDeal.dealNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Property:</span>
                <span className="font-bold text-white">{selectedDeal.property?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Escrow Value:</span>
                <span className="font-mono font-bold text-emerald-400">
                  ${selectedDeal.agreedPriceDisplay?.toLocaleString()} USDT
                </span>
              </div>
            </div>

            {/* Resolution Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/70">Select Resolution Direction</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setResolutionType("COMPLETE")}
                  className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                    resolutionType === "COMPLETE"
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow"
                      : "bg-[#080B0E] border-white/10 text-white/60 hover:text-white"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-emerald-400" />
                  Release to Seller
                  <p className="text-[10px] font-normal text-white/40 mt-0.5">
                    Closes deal & credits commissions
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setResolutionType("REFUND")}
                  className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                    resolutionType === "REFUND"
                      ? "bg-red-500/20 border-red-500 text-red-400 shadow"
                      : "bg-[#080B0E] border-white/10 text-white/60 hover:text-white"
                  }`}
                >
                  <XCircle className="w-4 h-4 mx-auto mb-1 text-red-400" />
                  Refund to Buyer
                  <p className="text-[10px] font-normal text-white/40 mt-0.5">
                    Cancels deal & reverses commissions
                  </p>
                </button>
              </div>
            </div>

            {/* Mandatory Reason */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70">
                Administrative Justification <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Detail escrow release justification for immutable audit log..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {msg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  msg.ok
                    ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                    : "bg-red-500/10 border border-red-500/30 text-red-400"
                }`}
              >
                {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {msg.text}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedDeal(null)}
                className="w-1/3 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting || !reason.trim()}
                onClick={handleResolveDeal}
                className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Settlement"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
