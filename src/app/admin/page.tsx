"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Building2,
  Headphones,
  ArrowRight,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Percent,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface DashboardData {
  kpis: {
    totalUsers: number;
    newUsersToday: number;
    activeProperties: number;
    pendingProperties: number;
    totalDeals: number;
    pendingKycCount: number;
    pendingWithdrawalsCount: number;
    openSupportTickets: number;
    todayOrders: number;
    totalCommissionsMinor: string;
    userProfitPercentage?: number;
    profitDistributionActive?: boolean;
  };
  killSwitches: {
    withdrawalsPaused: boolean;
    depositsPaused: boolean;
    tradeOrdersPaused: boolean;
    maintenanceMode: boolean;
  };
  trendData: Array<{ day: string; users: number; volumeUsdt: number; orders: number }>;
  dealsBreakdown: Array<{ name: string; value: number; fill: string }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard/stats")
      .then((r) => r.json())
      .then((res) => setData(res))
      .catch((err) => console.error("Error loading stats:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-white/5 rounded-2xl w-1/3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white/5 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  const { kpis, killSwitches, trendData, dealsBreakdown } = data;

  const anyKillSwitchActive =
    killSwitches.withdrawalsPaused ||
    killSwitches.depositsPaused ||
    killSwitches.tradeOrdersPaused ||
    killSwitches.maintenanceMode;

  return (
    <div className="space-y-8">
      {/* Title & Date Range */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Executive Command Center
          </h1>
          <p className="text-xs text-white/50 mt-1 font-mono">
            Platform Health, Double-Entry Liquidity & Operational Moderation
          </p>
        </div>

        {/* Quick System Status */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141920] border border-white/10 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-white/70">Ledger Balanced</span>
          </div>
          <Link
            href="/admin/audit/reconciliation"
            className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reconcile
          </Link>
        </div>
      </div>

      {/* EMERGENCY KILL SWITCH ALERT BANNER */}
      {anyKillSwitchActive && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/40 text-red-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
            <div>
              <p className="font-bold text-sm text-red-100">CRITICAL: Active System Kill Switch Engaged</p>
              <p className="text-xs text-red-300/80">
                {killSwitches.withdrawalsPaused && "• Withdrawals PAUSED "}
                {killSwitches.depositsPaused && "• Deposits PAUSED "}
                {killSwitches.tradeOrdersPaused && "• P2P Trading PAUSED "}
                {killSwitches.maintenanceMode && "• Maintenance Mode ACTIVE"}
              </p>
            </div>
          </div>
          <Link
            href="/admin/withdrawals"
            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
          >
            Manage Switches
          </Link>
        </div>
      )}

      {/* PENDING ACTIONS NOTIFICATION BAR */}
      {(kpis.pendingKycCount > 0 || kpis.pendingWithdrawalsCount > 0 || kpis.pendingProperties > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {kpis.pendingKycCount > 0 && (
            <Link
              href="/admin/kyc"
              className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between hover:bg-amber-500/15 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-amber-200">
                  {kpis.pendingKycCount} KYC Pending Review
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
            </Link>
          )}

          {kpis.pendingWithdrawalsCount > 0 && (
            <Link
              href="/admin/withdrawals"
              className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between hover:bg-purple-500/15 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <ArrowUpRight className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-semibold text-purple-200">
                  {kpis.pendingWithdrawalsCount} Withdrawals Awaiting Review
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
            </Link>
          )}

          {kpis.pendingProperties > 0 && (
            <Link
              href="/admin/properties"
              className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-between hover:bg-blue-500/15 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-semibold text-blue-200">
                  {kpis.pendingProperties} Listings Pending Verification
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-blue-400" />
            </Link>
          )}
        </div>
      )}

      {/* PRIMARY KPI METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* User Profit Rate KPI */}
        <div className="p-5 rounded-3xl bg-[#12161C] border border-amber-500/20 bg-gradient-to-b from-amber-500/5 to-transparent space-y-3 shadow-lg">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span className="font-semibold text-amber-200/90">User Profit Rate</span>
            <div className="p-1.5 rounded-lg bg-amber-400/10 text-amber-400">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-amber-400 font-mono tracking-tight">
              {kpis.userProfitPercentage ?? 1.5}%
            </span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              kpis.profitDistributionActive !== false 
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" 
                : "bg-red-500/10 text-red-400 border border-red-500/30"
            }`}>
              {kpis.profitDistributionActive !== false ? "Active" : "Paused"}
            </span>
          </div>
          <Link
            href="/admin/trade-settings"
            className="text-[11px] text-amber-400 hover:text-amber-300 hover:underline flex items-center gap-1 font-medium pt-1"
          >
            <span>Change % rate</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Total Users */}
        <div className="p-5 rounded-3xl bg-[#12161C] border border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span>Total Accounts</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-white">{kpis.totalUsers}</span>
            <span className="text-xs text-emerald-400 font-mono">+{kpis.newUsersToday} today</span>
          </div>
          <Link
            href="/admin/users"
            className="text-[11px] text-purple-400 hover:underline flex items-center gap-1 font-medium pt-1"
          >
            <span>User directory</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Real Estate Listings */}
        <div className="p-5 rounded-3xl bg-[#12161C] border border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span>Verified Properties</span>
            <Building2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-white">{kpis.activeProperties}</span>
            <span className="text-xs text-amber-400 font-mono">{kpis.pendingProperties} pending</span>
          </div>
          <Link
            href="/admin/properties"
            className="text-[11px] text-blue-400 hover:underline flex items-center gap-1 font-medium pt-1"
          >
            <span>Listing moderation</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* P2P Orders Today */}
        <div className="p-5 rounded-3xl bg-[#12161C] border border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span>P2P Orders Today</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-white">{kpis.todayOrders}</span>
            <span className="text-xs text-white/40 font-mono">24h volume</span>
          </div>
          <Link
            href="/admin/orders"
            className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 font-medium pt-1"
          >
            <span>Order desk</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Open Support Tickets */}
        <div className="p-5 rounded-3xl bg-[#12161C] border border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span>Open Support Tickets</span>
            <Headphones className="w-4 h-4 text-pink-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-white">{kpis.openSupportTickets}</span>
            <span className="text-xs text-white/40 font-mono">In progress</span>
          </div>
          <Link
            href="/admin/support"
            className="text-[11px] text-pink-400 hover:underline flex items-center gap-1 font-medium pt-1"
          >
            <span>Ticket inbox</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* RECHARTS SECTION: TRENDS & BREAKDOWNS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Trading Volume & User Trend */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">7-Day Transaction & Volume Activity</h2>
              <p className="text-[11px] text-white/40 font-mono">Simulated USDT Volume (6 Minor Decimals)</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
              <span className="text-xs text-white/60">Volume (USDT)</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="day" stroke="#ffffff40" fontSize={11} />
                <YAxis stroke="#ffffff40" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0E1217",
                    borderColor: "#ffffff20",
                    borderRadius: "1rem",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="volumeUsdt"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#volGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Marketplace Properties Distribution */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Marketplace Listings & Deals</h2>
            <p className="text-[11px] text-white/40 font-mono">Real Estate Inventory Pipeline</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dealsBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dealsBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0E1217",
                    borderColor: "#ffffff20",
                    borderRadius: "0.75rem",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/5">
            {dealsBreakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="text-white/60">{item.name}</span>
                </div>
                <span className="font-mono font-bold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
