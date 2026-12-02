"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  DollarSign,
  Clock,
  Filter,
} from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sideFilter, setSideFilter] = useState("ALL");

  // Action Modal State
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [actionType, setActionType] = useState<"CONFIRM_PAYMENT" | "CANCEL_ORDER" | "MARK_DISPUTED" | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (sideFilter !== "ALL") params.set("side", sideFilter);

      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, sideFilter]);

  const handleExecuteAction = async () => {
    if (!reason.trim()) {
      setMsg({ text: "Please enter an administrative reason.", ok: false });
      return;
    }

    setSubmitting(true);
    setMsg({ text: "", ok: true });

    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionType,
          reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      setMsg({ text: data.message, ok: true });
      setTimeout(() => {
        setSelectedOrder(null);
        setActionType(null);
        setReason("");
        fetchOrders();
      }, 1500);
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
            P2P Buy & Sell Orders Desk
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Fiat Payment Verification, Double-Entry Escrow Release & Order Dispute Resolution
          </p>
        </div>

        {/* Side Filters */}
        <div className="flex gap-2">
          {["ALL", "BUY", "SELL"].map((s) => (
            <button
              key={s}
              onClick={() => setSideFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                sideFilter === s
                  ? s === "BUY"
                    ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                    : s === "SELL"
                    ? "bg-red-500 text-white shadow-lg shadow-red-500/20"
                    : "bg-purple-600 text-white"
                  : "bg-[#141920] border border-white/5 text-white/60 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Status Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#12161C] border border-white/5 flex gap-2 overflow-x-auto">
        {["ALL", "AWAITING_PAYMENT", "PAYMENT_MARKED", "COMPLETED", "CANCELLED", "DISPUTED"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all ${
              statusFilter === st
                ? "bg-amber-400 text-black shadow"
                : "bg-[#080B0E] border border-white/10 text-white/60 hover:text-white"
            }`}
          >
            {st.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mr-2" />
            <span className="text-xs font-mono">Loading P2P trade orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-16 text-center text-white/40">
            <p className="text-sm">No P2P trade orders found matching filter criteria.</p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards View (< 768px) */}
            <div className="md:hidden divide-y divide-white/5">
              {orders.map((o) => (
                <div key={o.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            o.side === "BUY"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {o.side}
                        </span>
                        <span className="font-mono font-bold text-white text-xs">#{o.orderNumber}</span>
                      </div>
                      <p className="text-[11px] text-white/40 mt-0.5">
                        {new Date(o.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
                        o.status === "COMPLETED"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : o.status === "PAYMENT_MARKED"
                          ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                          : o.status === "AWAITING_PAYMENT"
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          : "bg-red-500/20 text-red-400 border border-red-500/30"
                      }`}
                    >
                      {o.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-[#080B0E] border border-white/5 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-white/40 block">USDT Value</span>
                      <span className="font-bold text-white">${o.amountUsdt.toFixed(2)} USDT</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-white/40 block">Fiat Total</span>
                      <span className="font-bold text-emerald-400">
                        {o.fiatCurrency} {o.fiatAmount.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-white/40 block">User</span>
                      <span className="font-sans font-semibold text-white truncate block">{o.user?.fullName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-white/40 block">Channel & Transfer Info</span>
                      <span className="font-semibold text-amber-300 block">{o.paymentChannel.replace(/_/g, " ")}</span>
                      {o.senderAccountNumber && (
                        <span className="text-[10px] text-white/60 block font-mono">Bank Acc: {o.senderAccountNumber}</span>
                      )}
                      {o.senderCashNumber && (
                        <span className="text-[10px] text-white/60 block font-mono">Cash No: {o.senderCashNumber}</span>
                      )}
                      {o.senderCardNumber && (
                        <span className="text-[10px] text-white/60 block font-mono">Card: {o.senderCardNumber}</span>
                      )}
                      {(o.notificationPhone || o.notificationEmail) && (
                        <span className="text-[9px] text-emerald-400/80 block font-mono mt-0.5">
                          Notif: {o.notificationPhone || "-"} | {o.notificationEmail || "-"}
                        </span>
                      )}
                    </div>
                  </div>

                  {o.status !== "COMPLETED" && o.status !== "CANCELLED" && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(o);
                          setActionType("CONFIRM_PAYMENT");
                          setReason("Fiat payment receipt verified by admin desk.");
                          setMsg({ text: "", ok: true });
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-bold transition-colors"
                      >
                        Confirm Paid
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(o);
                          setActionType("CANCEL_ORDER");
                          setReason("Order cancelled by admin due to payment non-receipt.");
                          setMsg({ text: "", ok: true });
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold transition-colors"
                      >
                        Cancel Order
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Full Table View (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                  <tr>
                    <th className="py-4 px-6">Order #</th>
                    <th className="py-4 px-4">Side & Amount</th>
                    <th className="py-4 px-4">Fiat Valuation</th>
                    <th className="py-4 px-4">User</th>
                    <th className="py-4 px-4">Channel</th>
                    <th className="py-4 px-4">Status</th>
                    <th className="py-4 px-6 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Order Number */}
                      <td className="py-4 px-6 font-bold text-white text-xs">
                        #{o.orderNumber}
                        <p className="text-[10px] text-white/40 font-normal">
                          {new Date(o.createdAt).toLocaleDateString()}
                        </p>
                      </td>

                      {/* Side & Amount */}
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full mr-2 ${
                            o.side === "BUY"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {o.side}
                        </span>
                        <span className="font-bold text-white">${o.amountUsdt.toFixed(2)} USDT</span>
                      </td>

                      {/* Fiat Valuation */}
                      <td className="py-4 px-4 text-emerald-400 font-bold">
                        {o.fiatCurrency} {o.fiatAmount.toLocaleString()}
                        <p className="text-[10px] text-white/40 font-normal">Rate: {o.rate}</p>
                      </td>

                      {/* User */}
                      <td className="py-4 px-4 font-sans">
                        <p className="font-bold text-white text-xs">{o.user?.fullName}</p>
                        <p className="text-[10px] text-white/40 font-mono">{o.user?.email}</p>
                      </td>

                      {/* Channel & Payment Transfer Proof */}
                      <td className="py-4 px-4 text-white/70 text-xs">
                        <span className="font-bold text-white block">{o.paymentChannel.replace(/_/g, " ")}</span>
                        {o.payoutAccount && (
                          <p className="text-[10px] text-amber-300 font-mono mt-0.5">
                            Payout: {o.payoutAccount.accountTitle}: {o.payoutAccount.accountNumber} {o.payoutAccount.bankName ? `(${o.payoutAccount.bankName})` : ""}
                          </p>
                        )}
                        {o.senderAccountNumber && (
                          <p className="text-[10px] text-cyan-300 font-mono mt-0.5">
                            Bank Acc: {o.senderAccountNumber}
                          </p>
                        )}
                        {o.senderCashNumber && (
                          <p className="text-[10px] text-amber-300 font-mono mt-0.5">
                            Cash No: {o.senderCashNumber}
                          </p>
                        )}
                        {o.senderCardNumber && (
                          <p className="text-[10px] text-purple-300 font-mono mt-0.5">
                            Card: {o.senderCardNumber}
                          </p>
                        )}
                        {(o.notificationPhone || o.notificationEmail) && (
                          <p className="text-[9px] text-emerald-400 font-mono mt-0.5">
                            Alerts: {o.notificationPhone ? `📱 ${o.notificationPhone}` : ""} {o.notificationEmail ? `📧 ${o.notificationEmail}` : ""}
                          </p>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${
                            o.status === "COMPLETED"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : o.status === "PAYMENT_MARKED"
                              ? "bg-blue-500/20 text-blue-300 border border-blue-500/30 animate-pulse"
                              : o.status === "AWAITING_PAYMENT"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right font-sans">
                        {o.status !== "COMPLETED" && o.status !== "CANCELLED" && (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedOrder(o);
                                setActionType("CONFIRM_PAYMENT");
                                setReason("Fiat payment receipt verified by admin desk.");
                                setMsg({ text: "", ok: true });
                              }}
                              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-bold transition-colors"
                            >
                              Confirm Paid
                            </button>
                            <button
                              onClick={() => {
                                setSelectedOrder(o);
                                setActionType("CANCEL_ORDER");
                                setReason("Order cancelled by admin due to payment non-receipt.");
                                setMsg({ text: "", ok: true });
                              }}
                              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* ACTION MODAL — Bottom Sheet on Mobile, Centered Dialog on Desktop */}
      {selectedOrder && actionType && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4">
            <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto sm:hidden" />
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Order Moderation: #{selectedOrder.orderNumber}
            </h3>

            <div className="p-3.5 rounded-2xl bg-white/5 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-white/40">Action:</span>
                <span className="text-emerald-400 font-bold">{actionType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Order Value:</span>
                <span className="text-white font-bold">${selectedOrder.amountUsdt.toFixed(2)} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Fiat Total:</span>
                <span className="text-emerald-400 font-bold">{selectedOrder.fiatCurrency} {selectedOrder.fiatAmount?.toLocaleString()}</span>
              </div>
              {selectedOrder.senderAccountNumber && (
                <div className="flex justify-between pt-1 border-t border-white/5">
                  <span className="text-white/40">Sender Bank Acc:</span>
                  <span className="text-cyan-300 font-bold">{selectedOrder.senderAccountNumber}</span>
                </div>
              )}
              {selectedOrder.senderCashNumber && (
                <div className="flex justify-between pt-1 border-t border-white/5">
                  <span className="text-white/40">Sender Cash No:</span>
                  <span className="text-amber-300 font-bold">{selectedOrder.senderCashNumber}</span>
                </div>
              )}
              {selectedOrder.senderCardNumber && (
                <div className="flex justify-between pt-1 border-t border-white/5">
                  <span className="text-white/40">Sender Card:</span>
                  <span className="text-purple-300 font-bold">{selectedOrder.senderCardNumber}</span>
                </div>
              )}
              {selectedOrder.notificationPhone && (
                <div className="flex justify-between">
                  <span className="text-white/40">SMS Mobile:</span>
                  <span className="text-white">{selectedOrder.notificationPhone}</span>
                </div>
              )}
              {selectedOrder.notificationEmail && (
                <div className="flex justify-between">
                  <span className="text-white/40">Gmail Receipt:</span>
                  <span className="text-white">{selectedOrder.notificationEmail}</span>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">
                Administrative Reason <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State audit justification reason..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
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
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting || !reason.trim()}
                onClick={handleExecuteAction}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-2 disabled:opacity-50"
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
