"use client";

import { useEffect, useState } from "react";
import {
  Headphones,
  CheckCircle2,
  MessageSquare,
  Send,
  Loader2,
  Clock,
  Sparkles,
  User,
  Filter,
} from "lucide-react";

const CANNED_REPLIES = [
  { label: "KYC In Progress", text: "Hello, your identity verification is actively under compliance review. Please allow up to 24 hours." },
  { label: "Document Re-upload", text: "Please upload a clearer image of your government-issued ID showing all 4 corners clearly." },
  { label: "Escrow Status", text: "Your deal escrow has been locked securely. Inspection period is active until the mutually agreed closing date." },
  { label: "Withdrawal Confirmed", text: "Your withdrawal has passed administrative maker-checker compliance and is queued on BSC Testnet." },
];

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [respondingTicket, setRespondingTicket] = useState<any | null>(null);
  const [responseText, setResponseText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/support?status=${statusFilter}`);
      const data = await res.json();
      if (data.tickets) setTickets(data.tickets);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const handleSendResponse = async () => {
    if (!responseText.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: respondingTicket.id,
          status: "RESOLVED",
          adminResponse: responseText.trim(),
          reason: "Support ticket addressed with official resolution response",
        }),
      });

      if (res.ok) {
        setRespondingTicket(null);
        setResponseText("");
        fetchTickets();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Headphones className="w-6 h-6 text-pink-400" />
            Support Desk & Multi-Agent Inbox
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            24/7 Client Inquiries, Canned Compliance Templates & SLA Resolution
          </p>
        </div>

        <div className="flex gap-2">
          {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                statusFilter === st
                  ? "bg-pink-500 text-white shadow-lg shadow-pink-500/20"
                  : "bg-[#141920] border border-white/5 text-white/60 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-pink-400 mr-2" />
            <span className="text-xs font-mono">Loading support tickets...</span>
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-16 rounded-3xl bg-[#12161C] border border-white/5 text-center text-white/40">
            <p className="text-sm">No support tickets found matching filter.</p>
          </div>
        ) : (
          tickets.map((t) => (
            <div
              key={t.id}
              className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4 hover:border-pink-500/30 transition-all shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-pink-400">#{t.ticketNumber}</span>
                  <h3 className="font-bold text-white text-sm">{t.subject}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                      t.priority === "HIGH" || t.priority === "URGENT"
                        ? "bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse"
                        : "bg-amber-500/20 text-amber-400"
                    }`}
                  >
                    {t.priority}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                      t.status === "RESOLVED"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
              </div>

              <div className="text-xs text-white/70 bg-[#080B0E] p-4 rounded-2xl border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-white/40 font-mono">
                  <span>From: {t.name} ({t.email})</span>
                  <span>{new Date(t.createdAt).toLocaleString()}</span>
                </div>
                <p className="leading-relaxed text-white/80">{t.message}</p>
              </div>

              {t.adminResponse && (
                <div className="text-xs text-emerald-200 bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 space-y-1">
                  <p className="text-[11px] font-mono text-emerald-400 font-bold">Official Admin Resolution:</p>
                  <p className="leading-relaxed">{t.adminResponse}</p>
                </div>
              )}

              {t.status !== "RESOLVED" && (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => {
                      setRespondingTicket(t);
                      setResponseText("");
                    }}
                    className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Compose Response
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* RESPONSE COMPOSER MODAL */}
      {respondingTicket && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-pink-400" />
              Reply to #{respondingTicket.ticketNumber}
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/70 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Canned Response Templates:
              </label>
              <div className="flex flex-wrap gap-2">
                {CANNED_REPLIES.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setResponseText(c.text)}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-[11px] text-white/70 hover:text-white transition-colors"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Response Message</label>
              <textarea
                rows={5}
                required
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder="Type your response to the user..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setRespondingTicket(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting || !responseText.trim()}
                onClick={handleSendResponse}
                className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send Response & Resolve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
