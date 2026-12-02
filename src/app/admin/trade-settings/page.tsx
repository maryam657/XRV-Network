"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Settings,
  Percent,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  Sliders,
  Sparkles,
  Calculator,
  RefreshCw,
  Info
} from "lucide-react";

interface TradeSettingsData {
  id: string;
  usdtPkrRate: number;
  usdtUsdRate: number;
  usdtEurRate: number;
  feePercentage: number;
  userProfitPercentage: number;
  profitDistributionActive: boolean;
  profitNotes: string;
  minBuyUsdt: number;
  maxBuyUsdt: number;
  minSellUsdt: number;
  maxSellUsdt: number;
  isTradingEnabled: boolean;
  updatedAt: string;
}

export default function AdminTradeSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  // Form state
  const [userProfitPct, setUserProfitPct] = useState("1.50");
  const [profitActive, setProfitActive] = useState(true);
  const [profitPolicyNote, setProfitPolicyNote] = useState("Standard promotional liquidity yield percentage.");
  const [auditReason, setAuditReason] = useState("");

  // Exchange rate & limits state
  const [usdtPkr, setUsdtPkr] = useState("280");
  const [usdtUsd, setUsdtUsd] = useState("1.00");
  const [usdtEur, setUsdtEur] = useState("0.92");
  const [platformFee, setPlatformFee] = useState("0.50");
  const [minOrder, setMinOrder] = useState("10");
  const [maxOrder, setMaxOrder] = useState("50000");
  const [tradingActive, setTradingActive] = useState(true);

  // Quick preset profit percentages
  const PROFIT_PRESETS = ["0.50", "1.00", "1.50", "2.00", "2.50", "3.00", "5.00"];

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/trade/settings", { credentials: "include" });
      const data = await res.json();
      if (data.settings) {
        const s: TradeSettingsData = data.settings;
        setUserProfitPct(String(s.userProfitPercentage ?? 1.5));
        setProfitActive(s.profitDistributionActive ?? true);
        setProfitPolicyNote(s.profitNotes || "Standard platform profit rate.");
        setUsdtPkr(String(s.usdtPkrRate ?? 280));
        setUsdtUsd(String(s.usdtUsdRate ?? 1.0));
        setUsdtEur(String(s.usdtEurRate ?? 0.92));
        setPlatformFee(String(s.feePercentage ?? 0.5));
        setMinOrder(String(s.minBuyUsdt ?? 10));
        setMaxOrder(String(s.maxBuyUsdt ?? 50000));
        setTradingActive(s.isTradingEnabled ?? true);
      }
    } catch (e) {
      console.error(e);
      setMsg({ text: "Failed to load current settings from database", ok: false });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: "", ok: true });

    const profitNum = parseFloat(userProfitPct);
    if (isNaN(profitNum) || profitNum < 0 || profitNum > 100) {
      setMsg({ text: "User Profit Percentage must be a valid number between 0% and 100%", ok: false });
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/admin/trade/settings", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userProfitPercentage: profitNum,
          profitDistributionActive: profitActive,
          profitNotes: profitPolicyNote.trim(),
          usdtPkrRate: parseFloat(usdtPkr) || 280,
          usdtUsdRate: parseFloat(usdtUsd) || 1.0,
          usdtEurRate: parseFloat(usdtEur) || 0.92,
          feePercentage: parseFloat(platformFee) || 0.5,
          minBuyUsdt: parseFloat(minOrder) || 10,
          maxBuyUsdt: parseFloat(maxOrder) || 50000,
          isTradingEnabled: tradingActive,
          reason: auditReason.trim() || `Admin updated user profit percentage to ${profitNum}%`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update settings");
      }

      setMsg({
        text: `Success! User profit percentage updated to ${profitNum}% across the platform.`,
        ok: true,
      });
      setAuditReason("");
      await fetchSettings();
    } catch (err: any) {
      setMsg({ text: err.message || "Failed to save settings", ok: false });
    } finally {
      setSaving(false);
    }
  };

  // Live simulation calculations
  const simPrincipal = 1000;
  const currentProfitVal = parseFloat(userProfitPct) || 0;
  const dailyReturn = (simPrincipal * currentProfitVal) / 100;
  const monthlyReturn = dailyReturn * 30;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#0B0E11]">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-24 md:pb-12 pt-2 px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
            title="Back to Admin Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Settings className="w-6 h-6 text-amber-400" />
              Platform Trade & User Profit Settings
            </h1>
            <p className="text-xs text-white/50 font-mono mt-0.5">
              Configure User Profit Percentage, Daily Yield Distribution & P2P Fiat Exchange Rates
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs flex items-center gap-1.5 font-mono"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* ========================================================= */}
        {/* SECTION 1: USER PROFIT PERCENTAGE CONFIGURATION (PRIMARY) */}
        {/* ========================================================= */}
        <div className="bg-gradient-to-br from-[#12161F] to-[#181D26] rounded-3xl p-5 sm:p-6 border-2 border-amber-400/30 shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  User Profit Percentage Configuration
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-400 text-black font-extrabold uppercase">
                    Admin Controlled
                  </span>
                </h2>
                <p className="text-xs text-white/60">
                  Set the daily profit/reward percentage credited to eligible user balances and daily income contracts.
                </p>
              </div>
            </div>

            {/* Distribution Status Pill */}
            <span
              className={`text-xs px-3 py-1 rounded-full font-bold font-mono ${
                profitActive
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-red-500/20 text-red-300 border border-red-500/30"
              }`}
            >
              {profitActive ? "Distribution Active" : "Distribution Paused"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Left: Input & Preset Chips */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="text-xs font-semibold text-white/80 block mb-1.5">
                  User Daily Profit Rate Percentage (%) <span className="text-amber-400">*</span>
                </label>
                <div className="relative rounded-2xl bg-[#0B0E11] border border-amber-400/40 p-3 flex items-center justify-between focus-within:border-amber-400 transition">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    required
                    value={userProfitPct}
                    onChange={(e) => setUserProfitPct(e.target.value)}
                    placeholder="1.50"
                    className="w-full bg-transparent text-3xl font-black text-amber-300 focus:outline-none font-mono"
                  />
                  <div className="flex items-center gap-1.5 shrink-0 pl-2">
                    <span className="text-base font-black text-white/60 font-mono">%</span>
                    <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-300">
                      per day
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick 1-Click Percentage Preset Chips */}
              <div>
                <span className="text-[11px] text-white/50 block mb-1.5 uppercase tracking-wider font-mono">
                  Quick Select Rate Presets:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PROFIT_PRESETS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setUserProfitPct(val)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-mono font-bold border transition ${
                        userProfitPct === val
                          ? "bg-amber-400 text-black border-amber-400 shadow-md shadow-amber-400/20"
                          : "bg-[#0B0E11] border-white/10 text-white/70 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {val}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Profit Distribution Toggle */}
              <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-white/5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-white block">User Profit Distribution Switch</span>
                  <span className="text-[11px] text-white/50 block">
                    Temporarily pause or resume automated profit calculations.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setProfitActive(!profitActive)}
                  className={`relative w-14 h-7 rounded-full transition-colors shrink-0 ${
                    profitActive ? "bg-emerald-500" : "bg-red-500/50"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                      profitActive ? "translate-x-7" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              {/* Policy Note / Admin Memo */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/70 block">
                  Profit Policy Memo / Display Note (Optional)
                </label>
                <input
                  type="text"
                  value={profitPolicyNote}
                  onChange={(e) => setProfitPolicyNote(e.target.value)}
                  placeholder="e.g. Q4 liquidity tier reward or standard daily profit"
                  className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Right: Interactive Profit Simulation Preview Box */}
            <div className="md:col-span-5 p-4 rounded-2xl bg-[#0B0E11] border border-white/10 space-y-3 font-mono text-xs">
              <div className="flex items-center gap-1.5 pb-2 border-b border-white/10 text-amber-400 font-bold">
                <Calculator className="w-4 h-4" />
                <span>Live Profit Simulation Matrix</span>
              </div>

              <p className="text-[11px] text-white/60 font-sans leading-relaxed">
                Based on current rate of <strong className="text-amber-300 font-mono">{currentProfitVal}%</strong>, simulated returns for a user holding <strong>1,000 USDT / XRV</strong>:
              </p>

              <div className="space-y-2 bg-[#141A24] p-3 rounded-xl border border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-white/40">Daily Profit:</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    +${dailyReturn.toFixed(2)} USDT / day
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/40">Weekly (7-Day):</span>
                  <span className="text-emerald-300 font-semibold">
                    +${(dailyReturn * 7).toFixed(2)} USDT
                  </span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-white/5">
                  <span className="text-white/40">Monthly (30-Day):</span>
                  <span className="text-amber-300 font-bold">
                    +${monthlyReturn.toFixed(2)} USDT
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-white/40 flex items-start gap-1 pt-1 font-sans">
                <Info className="w-3.5 h-3.5 shrink-0 text-amber-400/70 mt-0.5" />
                <span>
                  Adjusting this percentage will take effect across the daily income calculation engine immediately upon saving.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 2: P2P CURRENCY EXCHANGE RATES & PLATFORM FEES    */}
        {/* ========================================================= */}
        <div className="bg-[#181A20] rounded-3xl p-5 sm:p-6 border border-white/5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/5">
            <DollarSign className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Fiat Exchange Rates & Platform Fees</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-white/60">USDT / PKR Rate</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={usdtPkr}
                  onChange={(e) => setUsdtPkr(e.target.value)}
                  className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-400"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/40 font-mono">PKR</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/60">USDT / USD Rate</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  value={usdtUsd}
                  onChange={(e) => setUsdtUsd(e.target.value)}
                  className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-400"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/40 font-mono">USD</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/60">Platform Trade Fee (%)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="5"
                  value={platformFee}
                  onChange={(e) => setPlatformFee(e.target.value)}
                  className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-400"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/40 font-mono">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 3: ORDER LIMITS & GLOBAL TRADING SWITCH           */}
        {/* ========================================================= */}
        <div className="bg-[#181A20] rounded-3xl p-5 sm:p-6 border border-white/5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-purple-400" />
              <h2 className="text-base font-bold text-white">Order Limits & Global Trading Circuit Breaker</h2>
            </div>
            <button
              type="button"
              onClick={() => setTradingActive(!tradingActive)}
              className={`relative w-14 h-7 rounded-full transition-colors shrink-0 ${
                tradingActive ? "bg-emerald-500" : "bg-red-500/50"
              }`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                  tradingActive ? "translate-x-7" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-white/60">Minimum Order Size (USDT)</label>
              <input
                type="number"
                step="1"
                min="1"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-purple-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/60">Maximum Order Size (USDT)</label>
              <input
                type="number"
                step="1"
                min="1"
                value={maxOrder}
                onChange={(e) => setMaxOrder(e.target.value)}
                className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-purple-400"
              />
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 4: ADMINISTRATIVE AUDIT REASON & SUBMIT           */}
        {/* ========================================================= */}
        <div className="bg-[#181A20] rounded-3xl p-5 border border-white/5 space-y-3">
          <label className="text-xs font-semibold text-white/80 block">
            Administrative Audit Justification / Reason <span className="text-white/40 font-normal">(Recorded in immutable audit trail)</span>
          </label>
          <input
            type="text"
            value={auditReason}
            onChange={(e) => setAuditReason(e.target.value)}
            placeholder="e.g. Approved board adjustment of user profit percentage to 2.5% for liquidity growth"
            className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Action Message Alert */}
        {msg.text && (
          <div
            className={`p-4 rounded-2xl flex items-center gap-2.5 text-xs font-medium animate-scaleUp ${
              msg.ok
                ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                : "bg-red-500/15 border border-red-500/30 text-red-300"
            }`}
          >
            {msg.ok ? <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 shrink-0 text-red-400" />}
            <span>{msg.text}</span>
          </div>
        )}

        {/* Save CTA Button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[52px] py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-amber-400/20 transition disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          <span>{saving ? "Saving Changes to Database..." : "Save Platform & Profit Percentage Settings"}</span>
        </button>
      </form>
    </div>
  );
}
