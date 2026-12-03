"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  PlusCircle, 
  ArrowRightLeft, 
  Coins, 
  Clock, 
  CheckCircle2, 
  ShieldAlert, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  FileText,
  Lock,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Building2
} from "lucide-react";

export default function DashboardOverviewPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWalletBalance();
  }, []);

  const fetchWalletBalance = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/wallet/balance");
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const wallet = data?.wallet || {
    available: 0,
    locked: 0,
    total: 0,
    xrvTokens: 5000,
  };

  const user = data?.user || {};

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Risk Notice Bar */}
      <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            <strong>Disclaimer:</strong> Digital asset prices can change. No profit is promised. Local testnet & mock ledger active.
          </span>
        </div>
        <span className="text-[10px] font-mono uppercase bg-amber-500/20 px-2 py-0.5 rounded font-bold shrink-0">
          Mock / Testnet
        </span>
      </div>

      {/* STEP 2: Prominent Wallet Balance Card (Binance-Inspired Dark Theme) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#1E2329] to-[#14171A] border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/5 blur-3xl pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                Total Portfolio Valuation
              </span>
              <button
                onClick={fetchWalletBalance}
                title="Refresh Ledger"
                className="text-slate-500 hover:text-amber-400 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-amber-400" : ""}`} />
              </button>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                ${wallet.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs font-mono font-bold text-amber-400">USDT</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              ≈ {(wallet.total * 280).toLocaleString()} <span className="font-semibold text-slate-300">PKR</span> (Estimated @ 280 PKR/USDT)
            </div>
          </div>

          {/* User Status Badge */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              KYC {user.kycStatus || "APPROVED"}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Role: <strong className="text-white">{user.role || "USER"}</strong>
            </span>
          </div>
        </div>

        {/* Available vs Locked Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-[#0B0E11]/80 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Available USDT</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div className="text-xl font-extrabold text-emerald-400">
              ${wallet.available.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Ready for trading & withdrawal</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B0E11]/80 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Locked in Escrow</span>
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-extrabold text-amber-400">
              ${wallet.locked.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Committed in active deals/trades</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B0E11]/80 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>XRV Token Balance</span>
              <Coins className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-extrabold text-purple-300">
              {wallet.xrvTokens.toLocaleString()} <span className="text-xs text-purple-400 font-normal">XRV</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">Utility & syndicate discounts</div>
          </div>
        </div>

        {/* STEP 2: PROMINENT "ADD FUNDS" ACTION BAR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            href="/funds/deposit"
            className="py-4 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 transition transform hover:-translate-y-0.5"
          >
            <PlusCircle className="w-5 h-5 shrink-0" />
            <span>Auto Deposit (Crypto)</span>
          </Link>

          <Link
            href="/funds/add"
            className="py-4 px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-amber-400/25 transition transform hover:-translate-y-0.5"
          >
            <PlusCircle className="w-5 h-5 shrink-0" />
            <span>Buy USDT (PKR)</span>
          </Link>

          <Link
            href="/funds/trade?side=sell"
            className="py-4 px-4 rounded-2xl bg-[#2B313A] hover:bg-[#363D47] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
          >
            <ArrowDownLeft className="w-4 h-4 text-red-400" />
            <span>Sell USDT</span>
          </Link>

          <Link
            href="/dashboard/orders"
            className="py-4 px-4 rounded-2xl bg-[#2B313A] hover:bg-[#363D47] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
          >
            <FileText className="w-4 h-4 text-brand-sky" />
            <span>Orders History</span>
          </Link>
        </div>
      </div>

      {/* Quick Trade Shortcut Banner */}
      <div className="p-5 rounded-3xl bg-[#181A20] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Instant P2P Trading Desk</h3>
            <p className="text-xs text-slate-400">
              Buy or sell USDT directly with Bank Transfer, Easypaisa, or JazzCash at live market rates.
            </p>
          </div>
        </div>

        <Link
          href="/funds/trade"
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition flex items-center justify-center gap-1.5 shrink-0"
        >
          <span>Open Trade Desk</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Real Estate Deals Summary */}
      <div className="p-6 rounded-3xl bg-[#181A20] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-sky" />
            <span>Recent Deals & Ledger Activity</span>
          </h3>
          <Link href="/real-estate" className="text-xs text-brand-sky hover:underline flex items-center gap-1">
            <span>Browse Properties</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-4 rounded-2xl bg-[#0B0E11] border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-white">Greenfield Eco Residential Plot</span>
            <span className="text-slate-400 block mt-0.5">Deal #XRV-DEAL-2026-001 • Escrow Settled</span>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-emerald-400 font-bold block">$380,000.00 USDT</span>
            <span className="text-slate-500 text-[11px]">Ledger Confirmed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
