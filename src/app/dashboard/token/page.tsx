"use client";

import { useEffect, useState } from "react";
import { Coins, ShieldAlert, Cpu, ArrowUpRight, CheckCircle2, Lock } from "lucide-react";

export default function DashboardTokenPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      });
  }, []);

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">XRV Token Holdings & Utility</h1>
        <p className="text-xs text-slate-400 mt-1">Review simulated token balances, marketplace privileges, and BEP-20 conversion readiness.</p>
      </div>

      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
        <p>
          <strong>Simulated Asset Notice:</strong> Token details and balances are strictly demo allocations for testing local interface mechanics. Real BEP-20 smart contract details pending announcement.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-purple-500/30 space-y-2">
          <span className="text-xs text-slate-400">Total XRV Token Balance</span>
          <div className="text-3xl font-black text-purple-300">
            {user?.demoTokensXRV?.toLocaleString() || "5,000"} <span className="text-sm font-normal text-purple-400">XRV</span>
          </div>
          <div className="text-[11px] text-slate-400">Simulated local balance</div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">Hypothetical Valuation</span>
          <div className="text-3xl font-black text-emerald-400">
            ${((user?.demoTokensXRV || 5000) * 0.20).toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400">Pegged at 0.20 USDT prototype benchmark</div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-2">
          <span className="text-xs text-slate-400">Marketplace Fee Discount</span>
          <div className="text-3xl font-black text-brand-sky">
            15% OFF
          </div>
          <div className="text-[11px] text-slate-400">Active rank benefit</div>
        </div>
      </div>

      {/* Conversion Simulator */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
        <h3 className="text-lg font-bold text-white">Simulated BEP-20 / USDT Conversion</h3>
        <p className="text-xs text-slate-400">
          Hypothetical swap interface demonstrating how BEP-20 liquidity integration will operate upon mainnet release.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800">
            <span className="text-xs text-slate-400 block mb-1">Simulated Holding</span>
            <div className="text-xl font-bold text-white">{user?.demoTokensXRV || 5000} XRV</div>
          </div>
          <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800">
            <span className="text-xs text-slate-400 block mb-1">Target Network</span>
            <div className="text-xl font-bold text-brand-sky">BNB Chain (BEP-20)</div>
          </div>
        </div>

        <button
          disabled
          className="w-full py-3.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider cursor-not-allowed border border-slate-700"
        >
          Transfers Disabled In Demo Prototype
        </button>
      </div>
    </div>
  );
}
