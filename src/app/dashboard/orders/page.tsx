"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight, ArrowDownLeft, Clock, CheckCircle2,
  XCircle, Loader2, Filter, Download, ChevronRight, RefreshCw
} from "lucide-react";

type OrderStatus = "CREATED" | "AWAITING_PAYMENT" | "PAYMENT_MARKED" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "EXPIRED";
type OrderType = "BUY" | "SELL";

interface Order {
  id: string;
  type: OrderType;
  status: OrderStatus;
  amountMinor: string;
  fiatAmountMinor: string;
  fiatCurrency: string;
  paymentChannel: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const TYPE_FILTERS: { label: string; value: string }[] = [
  { label: "All Types", value: "ALL" },
  { label: "Buy", value: "BUY" },
  { label: "Sell", value: "SELL" },
];

function statusBadge(status: OrderStatus) {
  const map: Record<OrderStatus, { label: string; cls: string }> = {
    CREATED: { label: "Created", cls: "bg-blue-500/20 text-blue-400" },
    AWAITING_PAYMENT: { label: "Awaiting Payment", cls: "bg-amber-500/20 text-amber-400" },
    PAYMENT_MARKED: { label: "Payment Marked", cls: "bg-blue-500/20 text-blue-300" },
    CONFIRMED: { label: "Confirmed", cls: "bg-emerald-500/20 text-emerald-400" },
    COMPLETED: { label: "Completed", cls: "bg-emerald-500/20 text-emerald-400" },
    CANCELLED: { label: "Cancelled", cls: "bg-red-500/20 text-red-400" },
    EXPIRED: { label: "Expired", cls: "bg-red-500/20 text-red-400" },
  };
  const { label, cls } = map[status];
  return <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${cls}`}>{label}</span>;
}

function formatUsdt(minor: string) {
  return (Number(minor) / 1_000_000).toFixed(2);
}
function formatFiat(minor: string) {
  return (Number(minor) / 100).toFixed(2);
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function isPending(status: OrderStatus) {
  return ["CREATED", "AWAITING_PAYMENT", "PAYMENT_MARKED", "CONFIRMED"].includes(status);
}

export default function DashboardOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch("/api/orders", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const filtered = orders.filter((o) => {
    if (typeFilter !== "ALL" && o.type !== typeFilter) return false;
    if (statusFilter === "PENDING" && !isPending(o.status)) return false;
    if (statusFilter === "COMPLETED" && o.status !== "COMPLETED") return false;
    if (statusFilter === "CANCELLED" && !["CANCELLED", "EXPIRED"].includes(o.status)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0B0E11] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0B0E11]/95 backdrop-blur border-b border-white/5 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <h1 className="text-lg font-bold">Order History</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchOrders(true)}
              disabled={refreshing}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 text-white/60 ${refreshing ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() => alert("CSV export — coming soon (mock)")}
              className="flex items-center gap-1 text-xs text-amber-400 border border-amber-400/30 px-3 py-1.5 rounded-xl hover:bg-amber-400/10 transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        {/* Filters */}
        <div className="space-y-3">
          {/* Status Filter */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  statusFilter === f.value
                    ? "bg-amber-400 text-black"
                    : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {/* Type Filter */}
          <div className="flex gap-2">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setTypeFilter(f.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  typeFilter === f.value
                    ? f.value === "BUY" ? "bg-emerald-500 text-white" :
                      f.value === "SELL" ? "bg-red-500 text-white" :
                      "bg-amber-400 text-black"
                    : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Filter className="w-10 h-10 text-white/20 mx-auto mb-3" />
            <p className="text-white/40">No orders found</p>
            <Link href="/funds/add" className="mt-4 inline-block text-amber-400 text-sm underline">
              Create your first order
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => (
              <Link
                key={order.id}
                href={`/funds/orders/${order.id}`}
                className="block bg-[#181A20] rounded-2xl p-4 border border-white/5 hover:border-amber-400/20 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${order.type === "BUY" ? "bg-emerald-500/15" : "bg-red-500/15"}`}>
                      {order.type === "BUY"
                        ? <ArrowDownLeft className="w-5 h-5 text-emerald-400" />
                        : <ArrowUpRight className="w-5 h-5 text-red-400" />
                      }
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-white">
                        {order.type === "BUY" ? "Bought" : "Sold"} {formatUsdt(order.amountMinor)} USDT
                      </p>
                      <p className="text-xs text-white/40 mt-0.5">
                        {order.fiatCurrency} {formatFiat(order.fiatAmountMinor)} · {order.paymentChannel.replace(/_/g, " ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      {statusBadge(order.status)}
                      <p className="text-xs text-white/30 mt-1">{formatDate(order.createdAt)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-amber-400 transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* New Order CTA */}
        <Link
          href="/funds/add"
          className="block w-full text-center py-3.5 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400 font-semibold text-sm hover:bg-amber-400/20 transition-colors"
        >
          + New Order
        </Link>
      </div>
    </div>
  );
}
