"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Zap,
  ShieldCheck,
  Copy,
  Check,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Wallet,
  QrCode,
  ArrowRight,
  Coins,
  Sparkles,
  ExternalLink,
  Loader2,
  UserCheck,
} from "lucide-react";

const CURRENCY_OPTIONS = [
  {
    code: "usdtbsc",
    label: "USDT (BEP-20)",
    network: "BNB Smart Chain",
    badge: "Recommended",
    eta: "~10-30 sec",
  },
  {
    code: "usdttrc20",
    label: "USDT (TRC-20)",
    network: "TRON Network",
    badge: "Popular",
    eta: "~30-60 sec",
  },
  {
    code: "bnbbsc",
    label: "BNB (BEP-20)",
    network: "BNB Smart Chain",
    badge: "Auto-Convert",
    eta: "~10-30 sec",
  },
];

const QUICK_AMOUNTS = ["25", "50", "100", "500", "1000"];

export default function AutoCryptoDepositPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [gatewayMode, setGatewayMode] = useState<string>("MOCK");
  const [history, setHistory] = useState<any[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [demoLoginLoading, setDemoLoginLoading] = useState(false);

  // Create form state
  const [payCurrency, setPayCurrency] = useState<string>("usdtbsc");
  const [amountUsdt, setAmountUsdt] = useState<string>("100");
  const [creating, setCreating] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Active invoice state
  const [activeInvoice, setActiveInvoice] = useState<any>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const [copiedField, setCopiedField] = useState<string>("");
  const [polling, setPolling] = useState<boolean>(false);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>("");

  const fetchWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/wallet/balance", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data?.wallet) setWallet(data.wallet);
        if (data?.user) setCurrentUser(data.user);
      }
    } catch {}
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/deposits/nowpayments", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data?.gateway?.mode) setGatewayMode(data.gateway.mode);
        if (data?.invoices) setHistory(data.invoices);
      }
    } catch {}
  }, []);

  const loadInitial = useCallback(async () => {
    setLoadingInit(true);
    try {
      const meRes = await fetch("/api/auth/me", { credentials: "include" });
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData?.user) {
          setCurrentUser(meData.user);
          await Promise.all([fetchWallet(), fetchHistory()]);
        } else {
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
    } finally {
      setLoadingInit(false);
    }
  }, [fetchWallet, fetchHistory]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  // Poll active pending invoice every 5 seconds for automatic credit detection
  const pollInvoiceStatus = useCallback(
    async (invoiceId: string) => {
      try {
        setPolling(true);
        const res = await fetch(`/api/deposits/nowpayments/${invoiceId}`, {
          credentials: "include",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.invoice) {
          setActiveInvoice(data.invoice);
          if (data.qrCodeDataUrl) setQrCodeDataUrl(data.qrCodeDataUrl);
          if (data.invoice.status === "FINISHED") {
            await Promise.all([fetchWallet(), fetchHistory()]);
          }
        }
      } catch {} finally {
        setPolling(false);
      }
    },
    [fetchWallet, fetchHistory]
  );

  useEffect(() => {
    if (!activeInvoice?.id) return;
    if (["FINISHED", "FAILED", "EXPIRED"].includes(activeInvoice.status)) return;

    const timer = setInterval(() => {
      pollInvoiceStatus(activeInvoice.id);
    }, 5000);

    return () => clearInterval(timer);
  }, [activeInvoice?.id, activeInvoice?.status, pollInvoiceStatus]);

  const handleQuickDemoLogin = async () => {
    setDemoLoginLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data?.user) {
        setCurrentUser(data.user);
        await Promise.all([fetchWallet(), fetchHistory()]);
      } else {
        setError(data?.error || "Quick demo login failed");
      }
    } catch {
      setError("Network error during quick sign in");
    } finally {
      setDemoLoginLoading(false);
    }
  };

  const handleCreateDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!currentUser) {
      setError("Please sign in first (or click Quick Demo Login above) to generate your deposit address.");
      return;
    }

    const parsed = parseFloat(amountUsdt);
    if (isNaN(parsed) || parsed < 10) {
      setError("Minimum automatic deposit is $10 USDT.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/deposits/nowpayments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          amountUsdt: parsed,
          payCurrency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not create deposit invoice");
      }
      setActiveInvoice(data.invoice);
      setQrCodeDataUrl(data.qrCodeDataUrl || "");
      await fetchHistory();
    } catch (err: any) {
      setError(err?.message || "Failed to generate deposit address");
    } finally {
      setCreating(false);
    }
  };

  const handleSimulateIpn = async (targetStatus: "confirming" | "finished") => {
    if (!activeInvoice?.id) return;
    setSimulating(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/deposits/nowpayments/${activeInvoice.id}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: targetStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "IPN simulation failed");
      }
      if (data.invoice) setActiveInvoice(data.invoice);
      if (data.message) setSuccessMsg(data.message);
      await Promise.all([fetchWallet(), fetchHistory()]);
    } catch (err: any) {
      setError(err?.message || "Simulation error");
    } finally {
      setSimulating(false);
    }
  };

  const handleSelectExisting = async (inv: any) => {
    setError("");
    setSuccessMsg("");
    await pollInvoiceStatus(inv.id);
  };

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const statusStep =
    activeInvoice?.status === "FINISHED"
      ? 3
      : ["CONFIRMING", "CONFIRMED", "SENDING"].includes(activeInvoice?.status)
      ? 2
      : 1;

  return (
    <div className="w-full min-h-dvh bg-[#0B0E11] text-slate-100 py-5 px-4 sm:px-6 lg:px-8 pb-28 md:pb-12">
      <div className="w-full max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Link
              href="/funds/add"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Deposit Methods</span>
            </Link>
            <Link
              href="/dashboard"
              className="min-h-[44px] hidden sm:inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white transition px-3 py-2 rounded-xl hover:bg-white/5"
            >
              Dashboard
            </Link>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Zap className="w-3.5 h-3.5" />
              NOWPayments · {gatewayMode}
            </span>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs bg-[#181A20] border border-slate-800 px-3 py-2 rounded-xl font-mono">
                  <Wallet className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-slate-400">Balance:</span>
                  <strong className="text-emerald-400">
                    ${(wallet?.available ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
                  </strong>
                </div>
                <div className="hidden md:flex items-center gap-1.5 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-3 py-2 rounded-xl">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[130px]">{currentUser.fullName}</span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                disabled={demoLoginLoading}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-extrabold bg-amber-400 hover:bg-amber-300 text-black flex items-center gap-1.5 shadow-lg shadow-amber-400/20 transition"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{demoLoginLoading ? "Signing in..." : "Quick Demo Login"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Automated Crypto Gateway · Instant Wallet Credit</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Auto Crypto Deposit (NOWPayments)
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Deposit USDT (BEP-20 / TRC-20) or BNB automatically. As soon as your transfer confirms on-chain, our verified IPN webhook credits your wallet within seconds.
            </p>
          </div>
        </div>

        {/* Main 12-Col Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (7 cols): Deposit Generator or Active Payment Card */}
          <div className="lg:col-span-7 space-y-5">
            {error && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {!activeInvoice ? (
              /* STEP 1: CREATE DEPOSIT INVOICE FORM */
              <form
                onSubmit={handleCreateDeposit}
                className="bg-[#181A20] p-5 sm:p-7 rounded-3xl border border-slate-800 shadow-2xl space-y-6"
              >
                {/* Network Selection */}
                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                    1. Select Network & Coin
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {CURRENCY_OPTIONS.map((opt) => {
                      const active = payCurrency === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => setPayCurrency(opt.code)}
                          className={`min-h-[76px] p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                            active
                              ? "bg-amber-400/10 border-amber-400 shadow-lg shadow-amber-400/10"
                              : "bg-[#0B0E11] border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-sm font-black ${active ? "text-amber-300" : "text-white"}`}>
                              {opt.label}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                active
                                  ? "bg-amber-400 text-black"
                                  : "bg-slate-800 text-slate-400"
                              }`}
                            >
                              {opt.badge}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                            <span>{opt.network}</span>
                            <span className="font-mono text-emerald-400">{opt.eta}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Amount Input */}
                <div className="space-y-2.5">
                  <label
                    htmlFor="deposit-amount"
                    className="text-xs font-bold uppercase tracking-wider text-slate-400 block"
                  >
                    2. Enter Deposit Amount (USDT)
                  </label>
                  <div className="rounded-2xl bg-[#0B0E11] border border-slate-700/80 p-4 focus-within:border-amber-400 transition flex items-center gap-3">
                    <span className="text-2xl font-black text-amber-400 select-none">$</span>
                    <input
                      id="deposit-amount"
                      type="text"
                      inputMode="decimal"
                      required
                      value={amountUsdt}
                      onChange={(e) => setAmountUsdt(e.target.value.replace(/[^0-9.]/g, ""))}
                      placeholder="100.00"
                      className="w-full bg-transparent text-2xl sm:text-3xl font-black text-white placeholder-slate-600 focus:outline-none font-mono text-[16px] sm:text-3xl"
                    />
                    <span className="text-xs font-bold font-mono px-3 py-1.5 rounded-xl bg-slate-800 text-white shrink-0">
                      USDT
                    </span>
                  </div>

                  {/* Quick Amount Pills */}
                  <div className="grid grid-cols-5 gap-2">
                    {QUICK_AMOUNTS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmountUsdt(preset)}
                        className={`min-h-[44px] rounded-xl text-xs font-mono font-bold border transition ${
                          amountUsdt === preset
                            ? "bg-amber-400 text-black border-amber-400 shadow-md shadow-amber-400/20"
                            : "bg-[#0B0E11] text-slate-300 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        ${preset}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Minimum deposit: $10 USDT · Auto-credited directly to your Available USDT Wallet upon confirmation.
                  </p>
                </div>

                {/* Submit CTA */}
                <button
                  type="submit"
                  disabled={creating || loadingInit}
                  className="w-full min-h-[54px] py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 transition disabled:opacity-50"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Generating NOWPayments Address...</span>
                    </>
                  ) : (
                    <>
                      <QrCode className="w-5 h-5" />
                      <span>Generate Instant Deposit Address</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* STEP 2: ACTIVE INVOICE & LIVE AUTO-CREDIT TRACKER */
              <div className="bg-[#181A20] p-5 sm:p-7 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
                {/* Header & Status Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">
                      Order ID: <span className="text-white font-bold">{activeInvoice.orderId}</span>
                    </div>
                    <h2 className="text-xl font-black text-white mt-0.5 flex items-center gap-2">
                      <span>Send {activeInvoice.payAmount} {activeInvoice.networkLabel}</span>
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border ${
                        activeInvoice.status === "FINISHED"
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                          : activeInvoice.status === "CONFIRMING"
                          ? "bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse"
                          : activeInvoice.status === "EXPIRED" || activeInvoice.status === "FAILED"
                          ? "bg-red-500/20 text-red-400 border-red-500/40"
                          : "bg-blue-500/20 text-blue-300 border-blue-500/40"
                      }`}
                    >
                      {activeInvoice.status}
                    </span>

                    <button
                      type="button"
                      onClick={() => pollInvoiceStatus(activeInvoice.id)}
                      disabled={polling}
                      aria-label="Refresh deposit status"
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 transition"
                    >
                      <RefreshCw className={`w-4 h-4 ${polling ? "animate-spin text-amber-400" : ""}`} />
                    </button>
                  </div>
                </div>

                {/* 3-Step Auto-Credit Progress Stepper */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { step: 1, title: "1. Send Crypto" },
                    { step: 2, title: "2. Confirming" },
                    { step: 3, title: "3. Auto-Credited" },
                  ].map((s) => {
                    const done = statusStep >= s.step;
                    return (
                      <div
                        key={s.step}
                        className={`p-2.5 rounded-xl border text-center text-[11px] font-bold transition ${
                          done
                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                            : "bg-[#0B0E11] border-slate-800 text-slate-500"
                        }`}
                      >
                        {s.title}
                      </div>
                    );
                  })}
                </div>

                {activeInvoice.status === "FINISHED" ? (
                  /* COMPLETED CELEBRATION CARD */
                  <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-4 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">
                        +${activeInvoice.amountUsdt.toFixed(2)} USDT Credited!
                      </h3>
                      <p className="text-xs text-emerald-300/90 mt-1">
                        Verified by NOWPayments IPN · Automatically added to your Available Wallet balance.
                      </p>
                    </div>
                    {activeInvoice.txHash && (
                      <div className="p-3 rounded-xl bg-[#0B0E11] border border-emerald-500/20 text-[11px] font-mono text-slate-300 break-all">
                        TX Hash: {activeInvoice.txHash}
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <Link
                        href="/dashboard"
                        className="flex-1 min-h-[48px] py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
                      >
                        <Wallet className="w-4 h-4" />
                        <span>View Wallet Balance</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveInvoice(null);
                          setSuccessMsg("");
                          setError("");
                        }}
                        className="flex-1 min-h-[48px] py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition"
                      >
                        New Auto-Deposit
                      </button>
                    </div>
                  </div>
                ) : (
                  /* QR CODE + ADDRESS CARD */
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center bg-[#0B0E11] p-5 rounded-2xl border border-slate-800">
                      {/* QR Code */}
                      <div className="sm:col-span-5 flex flex-col items-center justify-center">
                        {qrCodeDataUrl ? (
                          <div className="p-3 rounded-2xl bg-white shadow-xl">
                            <img
                              src={qrCodeDataUrl}
                              alt="NOWPayments Deposit QR Code"
                              className="w-44 h-44 object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-44 h-44 rounded-2xl bg-slate-900 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
                          </div>
                        )}
                        <span className="text-[10px] font-mono text-slate-400 mt-2">
                          Scan with Binance / Trust Wallet / MetaMask
                        </span>
                      </div>

                      {/* Details */}
                      <div className="sm:col-span-7 space-y-4">
                        <div>
                          <span className="text-[11px] font-semibold text-slate-400 uppercase block mb-1">
                            Deposit Address ({activeInvoice.networkLabel})
                          </span>
                          <div className="flex items-center gap-2 bg-[#181A20] border border-slate-700/80 rounded-xl p-2.5">
                            <code className="text-xs font-mono text-amber-300 break-all flex-1">
                              {activeInvoice.payAddress}
                            </code>
                            <button
                              type="button"
                              onClick={() => handleCopy("address", activeInvoice.payAddress)}
                              className="min-h-[44px] min-w-[44px] rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 flex items-center justify-center shrink-0 transition"
                              aria-label="Copy deposit address"
                            >
                              {copiedField === "address" ? (
                                <Check className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 rounded-xl bg-[#181A20] border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase block">Exact Amount</span>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-sm font-black font-mono text-white">
                                {activeInvoice.payAmount}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy("amount", String(activeInvoice.payAmount))}
                                className="text-slate-400 hover:text-amber-400 p-1"
                                aria-label="Copy exact amount"
                              >
                                {copiedField === "amount" ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-[#181A20] border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase block">Wallet Credit</span>
                            <div className="text-sm font-black font-mono text-emerald-400 mt-1">
                              +${activeInvoice.priceAmount.toFixed(2)} USDT
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>Auto-checking NOWPayments every 5 seconds...</span>
                        </div>
                      </div>
                    </div>

                    {/* MOCK / SANDBOX TRIAL SIMULATOR PANEL */}
                    {activeInvoice.mode !== "LIVE" && (
                      <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                            <Zap className="w-4 h-4 text-amber-400" />
                            <span>Local Trial / Sandbox IPN Simulator</span>
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold">
                            {activeInvoice.mode} MODE
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Test the full automatic deposit flow right now without sending real crypto. Clicking below generates a genuine <strong>HMAC-SHA512 signed NOWPayments IPN webhook</strong> and auto-credits your wallet within seconds.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleSimulateIpn("finished")}
                            disabled={simulating}
                            className="flex-1 min-h-[48px] px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 transition disabled:opacity-50"
                          >
                            {simulating ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Zap className="w-4 h-4" />
                            )}
                            <span>Simulate Instant Payment & Auto-Credit</span>
                          </button>

                          {activeInvoice.status === "WAITING" && (
                            <button
                              type="button"
                              onClick={() => handleSimulateIpn("confirming")}
                              disabled={simulating}
                              className="min-h-[48px] px-4 py-3 rounded-xl bg-[#0B0E11] hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs transition"
                            >
                              Mark Confirming
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveInvoice(null)}
                        className="min-h-[44px] px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white transition"
                      >
                        ← Create Different Deposit
                      </button>
                      <span className="text-[11px] font-mono text-slate-500">
                        Payment ID: {activeInvoice.paymentId}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (5 cols): How It Works + Recent Deposits */}
          <div className="lg:col-span-5 space-y-5">
            {/* Security & Auto-Credit Explainer */}
            <div className="bg-[#181A20] p-5 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Instant Automatic Crediting</h3>
                  <p className="text-[11px] text-slate-400">Powered by NOWPayments API & IPN</p>
                </div>
              </div>

              <ol className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-400/15 text-amber-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>Choose <strong>USDT (BEP-20)</strong> and enter your deposit amount to generate a unique gateway address.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-400/15 text-amber-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>Send crypto from Binance, Trust Wallet, or MetaMask using the address or QR code.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-400/15 text-emerald-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>Within seconds of blockchain confirmation, our <strong>HMAC-SHA512 verified webhook</strong> credits your double-entry USDT wallet automatically.</span>
                </li>
              </ol>
            </div>

            {/* Recent Auto-Deposits */}
            <div className="bg-[#181A20] p-5 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span>Your Auto-Deposits</span>
                </h3>
                <button
                  type="button"
                  onClick={fetchHistory}
                  className="text-[11px] text-slate-400 hover:text-amber-400 font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Refresh
                </button>
              </div>

              {history.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#0B0E11] border border-slate-800/80 text-center text-xs text-slate-500">
                  No NOWPayments deposits yet. Generate an address to test instant auto-crediting.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {history.map((inv) => (
                    <button
                      key={inv.id}
                      type="button"
                      onClick={() => handleSelectExisting(inv)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                        activeInvoice?.id === inv.id
                          ? "bg-amber-400/10 border-amber-400/40"
                          : "bg-[#0B0E11] border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black font-mono text-white">
                            +${inv.amountUsdt.toFixed(2)} USDT
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {inv.networkLabel}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 truncate mt-0.5">
                          {inv.orderId} · {new Date(inv.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          inv.status === "FINISHED"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : inv.status === "CONFIRMING"
                            ? "bg-amber-500/20 text-amber-300"
                            : inv.status === "EXPIRED" || inv.status === "FAILED"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-blue-500/20 text-blue-300"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mandatory Risk Notice */}
        <div className="text-center text-[11px] text-slate-500 pt-2">
          Digital asset prices can change. No profit is promised.
        </div>
      </div>
    </div>
  );
}
