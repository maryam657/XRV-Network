"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  PlusCircle, 
  DollarSign, 
  TrendingUp, 
  ShieldAlert, 
  AlertCircle, 
  ArrowRight,
  Info
} from "lucide-react";

const QUICK_CHIPS = [50, 100, 500, 1000];

export default function AddFundsScreen() {
  const router = useRouter();
  const [amount, setAmount] = useState<string>("100");
  const [settings, setSettings] = useState<any>({
    usdtPkrRate: 280.0,
    minBuyUsdt: 10,
    maxBuyUsdt: 50000,
  });
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch("/api/admin/trade/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          setSettings(data.settings);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const numAmount = parseFloat(amount) || 0;
  const pkrEquivalent = Math.round(numAmount * (settings.usdtPkrRate || 280.0) * 100) / 100;

  const validateAmount = (val: number): boolean => {
    if (isNaN(val) || val <= 0) {
      setError("Please enter a valid positive amount.");
      return false;
    }
    if (val < (settings.minBuyUsdt || 10)) {
      setError(`Minimum deposit is ${settings.minBuyUsdt || 10} USDT.`);
      return false;
    }
    if (val > (settings.maxBuyUsdt || 50000)) {
      setError(`Maximum limit per transaction is ${settings.maxBuyUsdt || 50000} USDT.`);
      return false;
    }
    setError("");
    return true;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9.]/g, "");
    setAmount(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed)) {
      validateAmount(parsed);
    } else {
      setError("Please enter a valid amount.");
    }
  };

  const handleSelectChip = (chipAmount: number) => {
    setAmount(chipAmount.toString());
    validateAmount(chipAmount);
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateAmount(numAmount)) {
      // Step 3 ➔ Step 4: Navigate to Trade Screen carrying the amount
      router.push(`/funds/trade?amount=${encodeURIComponent(numAmount)}&side=buy`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-slate-100 flex flex-col justify-center py-6 px-4 sm:px-6">
      {/* 390px mobile-first container */}
      <div className="w-full max-w-[420px] mx-auto space-y-6">
        {/* Navigation header */}
        <div className="flex items-center justify-between pb-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <span className="text-[10px] font-mono uppercase bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-500/20 font-bold">
            Step 3 of 5
          </span>
        </div>

        {/* Card Body */}
        <div className="bg-[#181A20] p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Fast Deposit
            </span>
            <h1 className="text-2xl font-black text-white mt-1">Add Funds to Wallet</h1>
            <p className="text-xs text-slate-400 mt-1">
              Choose instant automated crypto deposit (NOWPayments) or buy USDT using local fiat channels.
            </p>
          </div>

          {/* Instant Auto-Crypto Deposit Banner (NOWPayments) */}
          <Link
            href="/funds/deposit"
            className="block p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 to-teal-500/10 border border-emerald-500/40 hover:border-emerald-400 transition group"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500 text-black">
                    AUTO · INSTANT
                  </span>
                  <span className="text-xs font-extrabold text-white">
                    Crypto Deposit (NOWPayments)
                  </span>
                </div>
                <p className="text-[11px] text-emerald-200/80 mt-1">
                  Deposit USDT (BEP-20 / TRC-20) or BNB — wallet credits automatically in seconds.
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <form onSubmit={handleContinue} className="space-y-6">
            {/* Big Numeric Input */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
                Enter Amount in USDT
              </label>

              <div className="relative rounded-2xl bg-[#0B0E11] border border-slate-700/80 p-4 focus-within:border-amber-400 transition shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-extrabold text-amber-400 select-none mr-2">$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoFocus
                    required
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    className="w-full bg-transparent text-3xl font-black text-white placeholder-slate-600 focus:outline-none font-mono"
                  />
                  <span className="text-sm font-bold text-slate-300 font-mono bg-slate-800/80 px-2.5 py-1 rounded-lg shrink-0">
                    USDT
                  </span>
                </div>

                {/* Live Fiat Estimate */}
                <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Estimated Pay (Fiat):</span>
                  <span className="font-extrabold text-emerald-400 font-mono">
                    ≈ {pkrEquivalent.toLocaleString()} PKR
                  </span>
                </div>
              </div>

              {/* Rate note */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span>Indicative Rate: 1 USDT = {settings.usdtPkrRate} PKR</span>
                <span>Min: {settings.minBuyUsdt} / Max: {settings.maxBuyUsdt.toLocaleString()}</span>
              </div>
            </div>

            {/* Quick-Select Chips */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Quick Select:
              </span>
              <div className="grid grid-cols-4 gap-2">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSelectChip(chip)}
                    className={`py-2 px-1 rounded-xl text-xs font-bold font-mono transition border ${
                      numAmount === chip
                        ? "bg-amber-400 text-black border-amber-400 shadow-md shadow-amber-400/20"
                        : "bg-[#0B0E11] text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800"
                    }`}
                  >
                    +${chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Validation Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Continue Button */}
            <button
              type="submit"
              disabled={Boolean(error) || numAmount <= 0}
              className="w-full py-4 px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-amber-400/25 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Continue to Trade</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Compliance & Risk Notice */}
          <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-slate-300">
              <Info className="w-3.5 h-3.5 text-amber-400" />
              <span>Simulated Payment Desk</span>
            </div>
            <p className="leading-relaxed text-slate-500">
              In this local demonstration, Bank Transfer, Easypaisa, and JazzCash payment confirmations simulate real ledger credits instantly without handling real fiat.
            </p>
          </div>
        </div>

        {/* Regulatory Risk Disclaimer */}
        <div className="text-center text-[11px] text-slate-500">
          Digital asset prices can change. No profit is promised.
        </div>
      </div>
    </div>
  );
}
