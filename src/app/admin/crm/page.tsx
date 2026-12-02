"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Globe,
  TrendingUp,
  UserCheck,
  ShieldAlert,
  AlertTriangle,
  Download,
  Filter,
  ArrowRight,
  Activity,
  Layers,
  Smartphone,
  Compass,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899"];

export default function CrmOverviewPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("14d");

  useEffect(() => {
    fetchOverview();
  }, [timeRange]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/crm/overview");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load CRM overview:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading User CRM Intelligence...</p>
        </div>
      </div>
    );
  }

  const { metrics, funnel, dailySeries, countryData, deviceData, sourceData } = data;

  const funnelChartData = [
    { stage: "1. Unique Visitors", count: funnel.visitors, color: "#3b82f6" },
    { stage: "2. Registered", count: funnel.registered, color: "#6366f1" },
    { stage: "3. KYC Submitted", count: funnel.kycSubmitted, color: "#8b5cf6" },
    { stage: "4. Funded Wallet", count: funnel.funded, color: "#10b981" },
    { stage: "5. Active Traders", count: funnel.traded, color: "#f59e0b" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-brand-blue" />
            User CRM & Analytics Hub
          </h1>
          <p className="text-sm text-slate-400">
            Real-time customer journey analytics, conversion funnel, traffic attribution, and compliance intelligence.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href="/api/admin/crm/export?type=traders"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" /> Export Traders
          </a>
          <Link
            href="/admin/crm/visitors"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-blue hover:bg-blue-600 text-white rounded-lg text-xs font-semibold transition shadow-lg shadow-blue-500/20"
          >
            <Globe className="w-3.5 h-3.5" /> Live Visitors <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Visitors */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Unique Visitors</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{metrics.uniqueVisitorsToday}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-medium">{metrics.uniqueVisitors7d}</span> in past 7 days
            </div>
          </div>
        </div>

        {/* Total Users */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Registered</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{metrics.totalUsers}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-indigo-400 font-medium">+{metrics.newUsersToday} today</span> &bull; {metrics.activeUsers} active
            </div>
          </div>
        </div>

        {/* Active Traders */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">P2P Traders</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{metrics.totalTraders}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-medium">{metrics.tradersToday} traded today</span>
            </div>
          </div>
        </div>

        {/* Compliance & Risk */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Restricted & Risk</span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">
              {metrics.blockedCount + metrics.restrictedCount}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-rose-400 font-medium">{metrics.blockedCount} blocked</span> &bull;{" "}
              <span className="text-amber-400 font-medium">{metrics.highRiskUsersCount} high risk</span>
            </div>
          </div>
        </div>
      </div>

      {/* Conversion Funnel & Daily Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Activity Trend (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-blue" />
                Traffic vs Signups vs Trades (Past 14 Days)
              </h2>
              <p className="text-xs text-slate-400">Correlation between inbound visitors, new account registrations, and P2P order volume.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[11px] text-blue-400">
                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Visitors
              </span>
              <span className="flex items-center gap-1 text-[11px] text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" /> Signups
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Trades
              </span>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries}>
                <defs>
                  <linearGradient id="visGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="tradesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="visitors" stroke="#3b82f6" fillOpacity={1} fill="url(#visGrad)" name="Visitors" />
                <Area type="monotone" dataKey="signups" stroke="#6366f1" fillOpacity={0} name="Signups" />
                <Area type="monotone" dataKey="trades" stroke="#10b981" fillOpacity={1} fill="url(#tradesGrad)" name="Trades" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Conversion Funnel (1 col) */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-purple-400" />
              Conversion Funnel
            </h2>
            <p className="text-xs text-slate-400 mb-4">Visitor-to-Trader drop-off lifecycle.</p>

            <div className="space-y-3">
              {funnelChartData.map((stage, idx) => {
                const pct = funnel.visitors > 0 ? Math.round((stage.count / funnel.visitors) * 100) : 0;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">{stage.stage}</span>
                      <span className="text-slate-400">
                        <strong className="text-white">{stage.count}</strong> ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{ width: `${Math.max(5, pct)}%`, backgroundColor: stage.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Overall Conversion Rate</span>
            <span className="font-semibold text-emerald-400">
              {funnel.visitors > 0 ? ((funnel.traded / funnel.visitors) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Traffic Attribution & Geo Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Geo Distribution */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-400" />
            Top Inbound Countries
          </h2>
          <p className="text-xs text-slate-400 mb-3">Geographic distribution of visitors & traders.</p>
          <div className="space-y-2.5">
            {countryData.map((c: any, i: number) => (
              <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-slate-800/60 last:border-0">
                <span className="text-slate-300 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  {c.country}
                </span>
                <span className="font-semibold text-slate-200">{c.count} sessions</span>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Sources & UTMs */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-400" />
            Acquisition Channels
          </h2>
          <p className="text-xs text-slate-400 mb-3">UTM Campaign & Referrer sources.</p>
          <div className="space-y-2.5">
            {sourceData.length > 0 ? (
              sourceData.map((s: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-slate-800/60 last:border-0">
                  <span className="text-slate-300">{s.source}</span>
                  <span className="font-semibold text-slate-200">{s.count} hits</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-3">Direct & organic platform navigation.</p>
            )}
          </div>
        </div>

        {/* Device & Platform Breakdown */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-purple-400" />
              Device Platform Split
            </h2>
            <p className="text-xs text-slate-400 mb-3">Operating environment breakdown.</p>
            <div className="space-y-2.5">
              {deviceData.map((d: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-slate-800/60 last:border-0">
                  <span className="text-slate-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    {d.name}
                  </span>
                  <span className="font-semibold text-slate-200">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Primary Client</span>
            <span className="font-semibold text-slate-200">Desktop Web (Next.js)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
