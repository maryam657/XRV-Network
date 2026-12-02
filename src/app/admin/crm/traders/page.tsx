"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LineChart,
  Search,
  Filter,
  TrendingUp,
  ArrowUpDown,
  Download,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  Award,
  DollarSign,
  Layers,
} from "lucide-react";

export default function CrmTradersPage() {
  const [traders, setTraders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [kycFilter, setKycFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("volume");
  const [totalDeskVolume, setTotalDeskVolume] = useState(0);
  const [totalDeskLtv, setTotalDeskLtv] = useState(0);

  useEffect(() => {
    fetchTraders();
  }, [kycFilter, sortBy]);

  const fetchTraders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (kycFilter !== "ALL") params.set("kyc", kycFilter);
      params.set("sortBy", sortBy);

      const res = await fetch(`/api/admin/crm/traders?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setTraders(json.traders || []);
        setTotalDeskVolume(json.totalDeskVolume || 0);
        setTotalDeskLtv(json.totalDeskLtv || 0);
      }
    } catch (err) {
      console.error("Failed to load traders:", err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadge = (score: number, band: string) => {
    if (band === "HIGH") {
      return (
        <span className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 font-semibold text-[10px]">
          HIGH ({score})
        </span>
      );
    }
    if (band === "MEDIUM") {
      return (
        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold text-[10px]">
          MED ({score})
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold text-[10px]">
        LOW ({score})
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <LineChart className="w-6 h-6 text-emerald-400" />
            Traders Registry & P2P Portfolio Desk
          </h1>
          <p className="text-sm text-slate-400">
            Comprehensive directory of active traders, trading volume, order completion rates, LTV yield, and position tracking.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href="/api/admin/crm/export?type=traders"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" /> Export Traders CSV
          </a>
        </div>
      </div>

      {/* Desk Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase font-semibold">Total Desk Trading Volume</div>
            <div className="text-xl font-bold text-white">
              ${totalDeskVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
            </div>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase font-semibold">Protocol LTV Fee Contribution</div>
            <div className="text-xl font-bold text-white">
              ${totalDeskLtv.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
            </div>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase font-semibold">Registered Active Traders</div>
            <div className="text-xl font-bold text-white">{traders.length} Accounts</div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search trader by name, email, country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchTraders()}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue"
            />
          </div>
          <button
            onClick={fetchTraders}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition"
          >
            Search
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={kycFilter}
            onChange={(e) => setKycFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
          >
            <option value="ALL">All KYC Statuses</option>
            <option value="APPROVED">KYC Verified Only</option>
            <option value="PENDING">KYC Pending Review</option>
            <option value="NOT_SUBMITTED">KYC Unverified</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
          >
            <option value="volume">Sort by Total Volume (Highest)</option>
            <option value="orders">Sort by Trade Count</option>
            <option value="ltv">Sort by Protocol LTV Yield</option>
            <option value="lastTrade">Sort by Recent Trading Activity</option>
          </select>
        </div>
      </div>

      {/* Traders Table & Mobile Stacked Cards */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        {/* Mobile Stacked Card View (< 768px) */}
        <div className="md:hidden divide-y divide-slate-800/60">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Loading traders directory...
            </div>
          ) : traders.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No active traders found matching search parameters.
            </div>
          ) : (
            traders.map((t, idx) => (
              <div key={t.userId} className="p-4 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {idx < 3 && (
                      <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-[10px] shrink-0">
                        #{idx + 1}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-white text-sm truncate">{t.fullName}</div>
                      <div className="text-[11px] text-slate-400 truncate">{t.email}</div>
                    </div>
                  </div>
                  <div className="shrink-0">{getRiskBadge(t.riskScore, t.riskBand)}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Total Volume</span>
                    <span className="font-bold text-white text-sm">
                      ${t.totalVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Est. LTV (Fees)</span>
                    <span className="font-bold text-emerald-400 text-sm">
                      ${t.estimatedLtv.toFixed(2)} USDT
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Buy / Sell</span>
                    <span className="text-emerald-400 font-medium">B: ${t.totalBuyVolume.toFixed(0)}</span>{" "}
                    <span className="text-slate-600">/</span>{" "}
                    <span className="text-rose-400 font-medium">S: ${t.totalSellVolume.toFixed(0)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Orders ({t.completionRate}% fill)</span>
                    <span className="text-slate-200 font-semibold">
                      {t.completedOrders} / {t.orderCount}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/admin/crm/users/${t.userId}?tab=trades`}
                  className="w-full min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-brand-blue text-white rounded-lg text-xs font-semibold transition"
                >
                  View 360 Profile <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (>= 768px) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Trader Account</th>
                <th className="py-3 px-4">KYC & Risk</th>
                <th className="py-3 px-4">Total Volume (USDT)</th>
                <th className="py-3 px-4">Buy vs Sell</th>
                <th className="py-3 px-4">Orders & Fill Rate</th>
                <th className="py-3 px-4">Est. LTV (Fees)</th>
                <th className="py-3 px-4">Last Trade</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Loading traders directory...
                  </td>
                </tr>
              ) : traders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No active traders found matching search parameters.
                  </td>
                </tr>
              ) : (
                traders.map((t, idx) => (
                  <tr key={t.userId} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {idx < 3 && (
                          <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-[10px]">
                            #{idx + 1}
                          </span>
                        )}
                        <div>
                          <Link
                            href={`/admin/crm/users/${t.userId}?tab=trades`}
                            className="font-medium text-white hover:text-brand-blue flex items-center gap-1.5"
                          >
                            {t.fullName}
                          </Link>
                          <div className="text-[11px] text-slate-400">{t.email}</div>
                          <div className="text-[10px] text-slate-500">{t.country}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                            t.kycStatus === "APPROVED"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                              : t.kycStatus === "PENDING"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                              : "bg-slate-800 text-slate-400 border border-slate-700"
                          }`}
                        >
                          {t.kycStatus}
                        </span>
                        <div>{getRiskBadge(t.riskScore, t.riskBand)}</div>
                        {t.isRestricted && (
                          <span className="inline-block px-1.5 py-0.2 bg-rose-500/20 text-rose-400 rounded text-[9px] font-bold">
                            RESTRICTED
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-sm">
                        ${t.totalVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Avg: ${t.avgOrderSize.toFixed(1)} USDT
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-emerald-400 font-medium text-xs">
                        Buy: ${t.totalBuyVolume.toFixed(1)}
                      </div>
                      <div className="text-rose-400 font-medium text-xs">
                        Sell: ${t.totalSellVolume.toFixed(1)}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Net: {t.netPosition >= 0 ? `+$${t.netPosition.toFixed(1)}` : `-$${Math.abs(t.netPosition).toFixed(1)}`}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-200">
                        {t.completedOrders} / {t.orderCount} orders
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {t.completionRate}% completion rate
                      </div>
                      {t.disputedOrders > 0 && (
                        <div className="text-[10px] text-rose-400 font-semibold">
                          {t.disputedOrders} disputed
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-emerald-400">
                        ${t.estimatedLtv.toFixed(2)} USDT
                      </div>
                      <div className="text-[10px] text-slate-500">0.5% fee margin</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">
                      {t.lastTradeDate ? (
                        <>
                          <div>{new Date(t.lastTradeDate).toLocaleDateString()}</div>
                          <div className="text-[10px] text-slate-500">
                            {new Date(t.lastTradeDate).toLocaleTimeString()}
                          </div>
                        </>
                      ) : (
                        <span className="text-slate-600">No trades</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/crm/users/${t.userId}?tab=trades`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-brand-blue hover:text-white text-slate-300 rounded-md text-[11px] font-semibold transition"
                      >
                        Profile <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
