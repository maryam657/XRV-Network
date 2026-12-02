"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Clock,
  ShieldCheck,
} from "lucide-react";

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [msg, setMsg] = useState({ text: "", ok: true });

  const fetchDeposits = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/deposits?status=${statusFilter}`);
      const data = await res.json();
      if (data.deposits) setDeposits(data.deposits);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeposits();
  }, [statusFilter]);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ArrowDownLeft className="w-6 h-6 text-emerald-400" />
            BSC Testnet Deposits & DLQ Monitor
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Blockchain Event Listener, Block Confirmations & Dead-Letter Queue Requeue
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex gap-2">
          {["ALL", "DETECTED", "CONFIRMING", "CREDITED", "FAILED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                statusFilter === st
                  ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                  : "bg-[#141920] border border-white/5 text-white/60 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {msg.text && (
        <div
          className={`p-3 rounded-2xl text-xs flex items-center gap-2 ${
            msg.ok ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-red-500/10 text-red-400 border border-red-500/30"
          }`}
        >
          {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {msg.text}
        </div>
      )}

      {/* Deposits Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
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
                  <th className="py-4 px-4">User & Address</th>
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
                    {/* TxHash */}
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

                    {/* User */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-white text-xs">{d.user?.fullName}</p>
                      <p className="text-[10px] text-white/40 font-mono">{d.user?.email}</p>
                    </td>

                    {/* Amount */}
                    <td className="py-4 px-4 text-right font-mono font-bold text-emerald-400 text-xs">
                      ${d.amountUsdt.toFixed(2)} USDT
                    </td>

                    {/* Block */}
                    <td className="py-4 px-4 font-mono text-white/60 text-xs">
                      #{d.blockNumber}
                    </td>

                    {/* Confirmations */}
                    <td className="py-4 px-4 font-mono text-white/60 text-xs">
                      {d.confirmations} / 12
                    </td>

                    {/* Status */}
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

                    {/* Actions */}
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
  );
}
