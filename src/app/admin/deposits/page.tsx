"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ArrowDownLeft,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Zap,
  Copy,
  Check,
  Globe,
  KeyRound,
  RefreshCw,
} from "lucide-react";

export default function AdminDepositsPage() {
  const [activeTab, setActiveTab] = useState<"NOWPAYMENTS" | "ONCHAIN">("NOWPAYMENTS");

  // NOWPayments state
  const [npInvoices, setNpInvoices] = useState<any[]>([]);
  const [npGateway, setNpGateway] = useState<any>(null);
  const [npStats, setNpStats] = useState<any>(null);
  const [npStatusFilter, setNpStatusFilter] = useState("ALL");
  const [npLoading, setNpLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // On-chain BSC DLQ state
  const [deposits, setDeposits] = useState<any[]>([]);
  const [loadingOnchain, setLoadingOnchain] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const [msg, setMsg] = useState({ text: "", ok: true });

  const fetchNowPayments = useCallback(async () => {
    setNpLoading(true);
    try {
      const res = await fetch(`/api/admin/deposits/nowpayments?status=${npStatusFilter}`);
      const data = await res.json();
      if (data.invoices) setNpInvoices(data.invoices);
      if (data.gateway) setNpGateway(data.gateway);
      if (data.stats) setNpStats(data.stats);
    } catch (e) {
      console.error(e);
    } finally {
      setNpLoading(false);
    }
  }, [npStatusFilter]);

  const fetchDeposits = useCallback(async () => {
    setLoadingOnchain(true);
    try {
      const res = await fetch(`/api/admin/deposits?status=${statusFilter}`);
      const data = await res.json();
      if (data.deposits) setDeposits(data.deposits);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingOnchain(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchNowPayments();
  }, [fetchNowPayments]);

  useEffect(() => {
    fetchDeposits();
  }, [fetchDeposits]);

  const handleConfirmNowPayments = async (id: string, mode: string) => {
    setConfirmingId(id);
    setMsg({ text: "", ok: true });
    try {
      const res = await fetch(`/api/admin/deposits/nowpayments/${id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode === "LIVE" ? "SYNC" : "CONFIRM" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setMsg({ text: data.message, ok: true });
      await Promise.all([fetchNowPayments(), fetchDeposits()]);
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setConfirmingId(null);
    }
  };

  const handleRetry = async (id: string) => {
    setRetryingId(id);
    setMsg({ text: "", ok: true });
    try {
      const res = await fetch(`/api/admin/deposits/${id}/retry`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Retry failed");
      setMsg({ text: data.message, ok: true });
      fetchDeposits();
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setRetryingId(null);
    }
  };

  const copyWebhookUrl = () => {
    if (!npGateway?.webhookUrl) return;
    navigator.clipboard.writeText(npGateway.webhookUrl);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ArrowDownLeft className="w-6 h-6 text-emerald-400" />
            Auto-Deposits (NOWPayments) & On-Chain Monitor
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Automated NOWPayments IPN Gateway, Instant Ledger Credit & BSC Deposit Reconciliation
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-[#12161C] p-1 rounded-2xl border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("NOWPAYMENTS")}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              activeTab === "NOWPAYMENTS"
                ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                : "text-white/60 hover:text-white"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>NOWPayments Auto-Deposits</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ONCHAIN")}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "ONCHAIN"
                ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                : "text-white/60 hover:text-white"
            }`}
          >
            On-Chain & DLQ ({deposits.length})
          </button>
        </div>
      </div>

      {/* NOWPAYMENTS GATEWAY STATUS & WEBHOOK CARD */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#12161C] border border-emerald-500/20 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-extrabold text-white">
                  NOWPayments Auto-Deposit Gateway
                </h2>
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                    npGateway?.effectiveMode === "LIVE"
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                      : npGateway?.effectiveMode === "SANDBOX"
                      ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  }`}
                >
                  {npGateway?.effectiveMode || "MOCK"} MODE
                </span>
              </div>
              <p className="text-xs text-white/50 mt-1">
                When a user deposits via NOWPayments, the signed HMAC-SHA512 IPN webhook automatically credits their USDT wallet within seconds.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="px-3 py-1.5 rounded-xl bg-[#0B0E11] border border-white/10 flex items-center gap-1.5 font-mono">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-white/50">API Key:</span>
              <span className={npGateway?.apiKeyConfigured ? "text-emerald-400 font-bold" : "text-amber-300"}>
                {npGateway?.apiKeyConfigured ? "Connected" : "Not Set (Trial)"}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-[#0B0E11] border border-white/10 flex items-center gap-1.5 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-white/50">IPN Secret:</span>
              <span className={npGateway?.ipnSecretConfigured ? "text-emerald-400 font-bold" : "text-amber-300"}>
                {npGateway?.ipnSecretConfigured ? "Verified" : "Local Trial Key"}
              </span>
            </div>
          </div>
        </div>

        {/* Stats + Webhook URL */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-white/5">
              <span className="text-[10px] uppercase font-mono text-white/40 block">Auto-Credited</span>
              <span className="text-lg font-black font-mono text-emerald-400">
                ${(npStats?.totalCreditedUsdt ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-white/5">
              <span className="text-[10px] uppercase font-mono text-white/40 block">Completed</span>
              <span className="text-lg font-black font-mono text-white">
                {npStats?.creditedCount ?? 0}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-white/5">
              <span className="text-[10px] uppercase font-mono text-white/40 block">Pending</span>
              <span className="text-lg font-black font-mono text-amber-400">
                {npStats?.pendingCount ?? 0}
              </span>
            </div>
          </div>

          <div className="md:col-span-6 p-3.5 rounded-2xl bg-[#0B0E11] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-white/40">
              <span className="flex items-center gap-1">
                <Globe className="w-3 h-3 text-emerald-400" />
                NOWPayments IPN Callback URL (Paste in NOWPayments Store Settings)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-xs font-mono text-emerald-300 truncate flex-1">
                {npGateway?.webhookUrl || "https://your-domain.com/api/webhooks/nowpayments"}
              </code>
              <button
                type="button"
                onClick={copyWebhookUrl}
                className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/80 flex items-center gap-1 shrink-0 transition"
              >
                {copiedWebhook ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedWebhook ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {msg.text && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
            msg.ok
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
              : "bg-red-500/10 text-red-400 border border-red-500/30"
          }`}
        >
          {msg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      {activeTab === "NOWPAYMENTS" ? (
        /* NOWPAYMENTS AUTO-DEPOSITS TABLE / CARDS */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {["ALL", "WAITING", "CONFIRMING", "FINISHED", "EXPIRED", "FAILED"].map((st) => (
                <button
                  key={st}
                  onClick={() => setNpStatusFilter(st)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                    npStatusFilter === st
                      ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                      : "bg-[#141920] border border-white/5 text-white/60 hover:text-white"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={fetchNowPayments}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#141920] border border-white/10 text-xs text-white/70 hover:text-white flex items-center gap-1.5 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${npLoading ? "animate-spin text-emerald-400" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
            {npLoading ? (
              <div className="p-16 flex justify-center items-center text-white/40">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mr-2" />
                <span className="text-xs font-mono">Loading NOWPayments invoices...</span>
              </div>
            ) : npInvoices.length === 0 ? (
              <div className="p-16 text-center text-white/40 space-y-2">
                <p className="text-sm font-semibold text-white/70">No NOWPayments auto-deposits yet.</p>
                <p className="text-xs">
                  Users can initiate an instant deposit from <code className="text-emerald-400">/funds/deposit</code>.
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Stacked Cards */}
                <div className="md:hidden divide-y divide-white/5">
                  {npInvoices.map((inv) => (
                    <div key={inv.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-white text-sm">{inv.user?.fullName || "User"}</p>
                          <p className="text-[11px] font-mono text-white/40">{inv.orderId}</p>
                        </div>
                        <span className="font-mono font-black text-emerald-400 text-sm">
                          +${inv.amountUsdt.toFixed(2)} USDT
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-white/5 text-white/70">{inv.networkLabel}</span>
                        <span className="px-2 py-0.5 rounded bg-white/5 text-amber-300">{inv.mode}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            inv.status === "FINISHED"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : inv.status === "CONFIRMING"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-blue-500/20 text-blue-300"
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>
                      {inv.status !== "FINISHED" && (
                        <button
                          type="button"
                          onClick={() => handleConfirmNowPayments(inv.id, inv.mode)}
                          disabled={confirmingId === inv.id}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>{inv.mode === "LIVE" ? "Sync Live Status" : "Simulate IPN & Auto-Credit"}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                      <tr>
                        <th className="py-4 px-5">Order & Payment ID</th>
                        <th className="py-4 px-4">User</th>
                        <th className="py-4 px-4">Network & Address</th>
                        <th className="py-4 px-4 text-right">Amount</th>
                        <th className="py-4 px-4">IPN / Mode</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {npInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 px-5 font-mono">
                            <p className="text-white font-bold text-xs">{inv.orderId}</p>
                            <p className="text-[10px] text-white/40">{inv.paymentId || "—"}</p>
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-bold text-white text-xs">{inv.user?.fullName}</p>
                            <p className="text-[10px] text-white/40 font-mono">{inv.user?.email}</p>
                          </td>
                          <td className="py-4 px-4 font-mono">
                            <p className="text-xs text-white/90">{inv.networkLabel}</p>
                            <p className="text-[10px] text-white/40 truncate max-w-[160px]" title={inv.payAddress}>
                              {inv.payAddress}
                            </p>
                          </td>
                          <td className="py-4 px-4 text-right font-mono font-bold text-emerald-400">
                            ${inv.amountUsdt.toFixed(2)} USDT
                          </td>
                          <td className="py-4 px-4 font-mono">
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] text-amber-300 font-bold">{inv.mode}</span>
                              {inv.ipnVerified && (
                                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3" /> IPN Verified
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                                inv.status === "FINISHED"
                                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                  : inv.status === "CONFIRMING"
                                  ? "bg-amber-500/20 text-amber-300 border-amber-500/30 animate-pulse"
                                  : inv.status === "EXPIRED" || inv.status === "FAILED"
                                  ? "bg-red-500/20 text-red-400 border-red-500/30"
                                  : "bg-blue-500/20 text-blue-300 border-blue-500/30"
                              }`}
                            >
                              {inv.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right">
                            {inv.status !== "FINISHED" ? (
                              <button
                                type="button"
                                onClick={() => handleConfirmNowPayments(inv.id, inv.mode)}
                                disabled={confirmingId === inv.id}
                                className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                              >
                                {confirmingId === inv.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Zap className="w-3.5 h-3.5" />
                                )}
                                <span>{inv.mode === "LIVE" ? "Sync Live" : "Verify & Credit"}</span>
                              </button>
                            ) : (
                              <span className="text-[10px] font-mono text-white/40">
                                {inv.creditedAt ? new Date(inv.creditedAt).toLocaleTimeString() : "Credited"}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* EXISTING ON-CHAIN BSC DEPOSITS & DLQ MONITOR */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["ALL", "DETECTED", "CONFIRMING", "CREDITED", "FAILED"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                  statusFilter === st
                    ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                    : "bg-[#141920] border border-white/5 text-white/60 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
            {loadingOnchain ? (
              <div className="p-16 flex justify-center items-center text-white/40">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mr-2" />
                <span className="text-xs font-mono">Scanning blockchain deposits...</span>
              </div>
            ) : deposits.length === 0 ? (
              <div className="p-16 text-center text-white/40">
                <p className="text-sm">No on-chain deposits found matching criteria.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                    <tr>
                      <th className="py-4 px-6">Transaction Hash</th>
                      <th className="py-4 px-4">User & Source</th>
                      <th className="py-4 px-4 text-right">Amount USDT</th>
                      <th className="py-4 px-4">Block #</th>
                      <th className="py-4 px-4">Confirmations</th>
                      <th className="py-4 px-4">Status</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {deposits.map((d) => (
                      <tr key={d.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-4 px-6 font-mono text-xs">
                          <a
                            href={`https://testnet.bscscan.com/tx/${d.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-purple-400 hover:underline flex items-center gap-1"
                          >
                            {d.txHash.slice(0, 10)}...{d.txHash.slice(-8)}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-bold text-white text-xs">{d.user?.fullName}</p>
                          <p className="text-[10px] text-white/40 font-mono">
                            {d.user?.email} · {d.fromAddress}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-right font-mono font-bold text-emerald-400 text-xs">
                          ${d.amountUsdt.toFixed(2)} USDT
                        </td>
                        <td className="py-4 px-4 font-mono text-white/60 text-xs">#{d.blockNumber}</td>
                        <td className="py-4 px-4 font-mono text-white/60 text-xs">{d.confirmations} / 12</td>
                        <td className="py-4 px-4">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              d.status === "CREDITED"
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                : d.status === "CONFIRMING"
                                ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                                : "bg-red-500/20 text-red-400 border border-red-500/30"
                            }`}
                          >
                            {d.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          {d.status !== "CREDITED" && (
                            <button
                              onClick={() => handleRetry(d.id)}
                              disabled={retryingId === d.id}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5 ml-auto transition-colors disabled:opacity-50"
                            >
                              <RotateCcw className={`w-3.5 h-3.5 ${retryingId === d.id ? "animate-spin" : ""}`} />
                              Retry & Credit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
