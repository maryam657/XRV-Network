"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  DollarSign,
  TrendingUp,
  Lock,
  Layers,
} from "lucide-react";

export default function AdminReconciliationPage() {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runMsg, setRunMsg] = useState("");

  const fetchReconciliation = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reconciliation");
      const json = await res.json();
      if (json.reconciliation) setData(json.reconciliation);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReconciliation();
  }, []);

  const handleRunReconcile = async () => {
    setRunning(true);
    setRunMsg("");
    try {
      const res = await fetch("/api/admin/reconciliation", { method: "POST" });
      const json = await res.json();
      if (json.message) setRunMsg(json.message);
      fetchReconciliation();
    } catch (e) {
      console.error(e);
    } finally {
      setRunning(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="p-16 flex justify-center items-center text-white/40">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
        <span className="text-xs font-mono">Auditing on-chain reserves vs ledger liabilities...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/audit"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <RotateCcw className="w-6 h-6 text-emerald-400" />
              Daily Financial Reconciliation & Solvency Audit
            </h1>
            <p className="text-xs text-white/50 font-mono mt-1">
              On-Chain Multi-Sig Reserves vs Platform Ledger Liabilities & XRV In Circulation
            </p>
          </div>
        </div>

        <button
          onClick={handleRunReconcile}
          disabled={running}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 self-start sm:self-auto"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
          Run Reconcile Now
        </button>
      </div>

      {runMsg && (
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {runMsg}
        </div>
      )}

      {/* SOLVENCY STATUS BANNER */}
      <div
        className={`p-6 rounded-3xl border flex items-center justify-between ${
          data.isSolvent
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
            : "bg-red-500/10 border-red-500/40 text-red-200"
        }`}
      >
        <div className="flex items-center gap-4">
          <ShieldCheck className={`w-8 h-8 ${data.isSolvent ? "text-emerald-400" : "text-red-400"}`} />
          <div>
            <h2 className="text-base font-bold text-white">
              {data.isSolvent ? "Platform 100% Fully Backed & Solvent" : "Discrepancy Detected"}
            </h2>
            <p className="text-xs text-white/60 font-mono mt-0.5">
              Coverage Ratio: <span className="text-emerald-400 font-bold">{data.reserveCoverageRatio}%</span> of all user liabilities backed by on-chain reserves.
            </p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
          {data.status}
        </span>
      </div>

      {/* THREE-PILLAR RECONCILIATION CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Ledger Liabilities */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span>User Ledger Liabilities</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-3xl font-black text-white font-mono">
            ${data.totalUserLiabilitiesUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-white/40 font-mono">
            Sum of all USER_AVAILABLE, USER_LOCKED_ESCROW & AFFILIATE_PAYABLE
          </p>
        </div>

        {/* Total On-Chain Reserves */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span>On-Chain Reserves (BSC Testnet)</span>
            <Lock className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-black text-emerald-400 font-mono">
            ${data.totalOnChainReservesUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <div className="text-[10px] text-white/40 font-mono space-y-0.5">
            <p>• Hot Multi-Sig: ${data.hotWalletReservesUsdt.toLocaleString()} USDT</p>
            <p>• Cold Vault: ${data.coldWalletReservesUsdt.toLocaleString()} USDT</p>
          </div>
        </div>

        {/* XRV Token in Circulation */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span>XRV Token Circulation</span>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-3xl font-black text-blue-400 font-mono">
            {data.totalXrvCirculation.toLocaleString()} XRV
          </p>
          <p className="text-[11px] text-white/40 font-mono">
            Peg Rule: Reserves $\ge$ XRV in Circulation
          </p>
        </div>
      </div>
    </div>
  );
}
