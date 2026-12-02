"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Download,
  Filter,
  Search,
  Loader2,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  Calendar,
  Layers,
} from "lucide-react";

export default function AdminLedgerPage() {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [accountType, setAccountType] = useState("ALL");
  const [direction, setDirection] = useState("ALL");

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (accountType !== "ALL") params.set("accountType", accountType);
      if (direction !== "ALL") params.set("direction", direction);

      const res = await fetch(`/api/admin/ledger?${params.toString()}`);
      const data = await res.json();
      if (data.entries) setEntries(data.entries);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [accountType, direction]);

  const handleExportCsv = () => {
    window.open(`/api/admin/ledger?export=csv`, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            Double-Entry Financial Ledger Explorer
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Zero-Float Micro-Unit Ledger Accounts, Dual-Sided Entries & CSV Export
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/ledger/adjustments"
            className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Maker-Checker Adjustments →
          </Link>

          <button
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#12161C] border border-white/5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-white/50">
            <Filter className="w-4 h-4 text-emerald-400" />
            <span>Filter Account:</span>
          </div>

          <select
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
            className="bg-[#080B0E] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
          >
            <option value="ALL">All Account Types</option>
            <option value="USER_AVAILABLE">USER_AVAILABLE</option>
            <option value="USER_LOCKED_ESCROW">USER_LOCKED_ESCROW</option>
            <option value="USER_PENDING_WITHDRAWAL">USER_PENDING_WITHDRAWAL</option>
            <option value="PLATFORM_FEES">PLATFORM_FEES</option>
            <option value="AFFILIATE_PAYABLE">AFFILIATE_PAYABLE</option>
            <option value="ESCROW_HOLDING">ESCROW_HOLDING</option>
          </select>

          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            className="bg-[#080B0E] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
          >
            <option value="ALL">Both Directions</option>
            <option value="CREDIT">CREDIT (+)</option>
            <option value="DEBIT">DEBIT (-)</option>
          </select>
        </div>

        <div className="text-xs text-white/40 font-mono">
          Displaying {entries.length} immutable ledger entrie{entries.length === 1 ? "" : "s"}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mr-2" />
            <span className="text-xs font-mono">Querying financial ledger...</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="p-16 text-center text-white/40">
            <p className="text-sm">No ledger entries found matching criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                <tr>
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-4">Account Type & User</th>
                  <th className="py-4 px-4">Direction</th>
                  <th className="py-4 px-4 text-right">Amount Minor</th>
                  <th className="py-4 px-4 text-right">USDT Valuation</th>
                  <th className="py-4 px-6">Transaction Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {entries.map((e) => (
                  <tr key={e.id} className="hover:bg-white/[0.02] transition-colors font-mono">
                    {/* Timestamp */}
                    <td className="py-4 px-6 text-white/60 text-[11px]">
                      {new Date(e.createdAt).toLocaleString()}
                    </td>

                    {/* Account Type & User */}
                    <td className="py-4 px-4">
                      <span className="font-bold text-white text-xs">{e.accountType}</span>
                      <p className="text-[10px] text-white/40">
                        {e.user?.email || "Platform Omnibus"}
                      </p>
                    </td>

                    {/* Direction */}
                    <td className="py-4 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          e.direction === "CREDIT"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-red-500/15 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {e.direction}
                      </span>
                    </td>

                    {/* Amount Minor */}
                    <td className="py-4 px-4 text-right text-white/60 text-[11px]">
                      {e.amountMinor}
                    </td>

                    {/* USDT Valuation */}
                    <td className="py-4 px-4 text-right font-bold text-white text-xs">
                      ${e.amountUsdt.toFixed(6)} USDT
                    </td>

                    {/* Transaction Description */}
                    <td className="py-4 px-6 text-white/70 max-w-[280px] truncate text-[11px]">
                      {e.transaction?.description}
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
