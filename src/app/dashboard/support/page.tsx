"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Headphones, PlusCircle, MessageSquare, Clock, CheckCircle2, AlertCircle } from "lucide-react";

export default function DashboardSupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/support")
      .then((res) => res.json())
      .then((data) => {
        if (data.tickets) setTickets(data.tickets);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Support Tickets</h1>
          <p className="text-xs text-slate-400 mt-1">Review active support requests and administrator responses.</p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue text-white text-xs font-bold hover:bg-blue-600 transition shadow-md shadow-brand-blue/20"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Support Ticket</span>
        </Link>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
        <h3 className="text-lg font-bold text-white">Submitted Tickets</h3>

        {loading ? (
          <div className="text-center py-8 text-xs text-slate-400">Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">
            No support tickets submitted yet. Click &quot;New Support Ticket&quot; if you need assistance.
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="p-5 rounded-2xl bg-navy-950 border border-slate-800/80 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-brand-sky font-bold">
                      {ticket.ticketNumber}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold">
                      Priority: {ticket.priority}
                    </span>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold self-start sm:self-auto ${
                      ticket.status === "RESOLVED"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-blue-500/20 text-brand-sky border border-blue-500/30"
                    }`}
                  >
                    Status: {ticket.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white">{ticket.subject}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ticket.message}</p>
                </div>

                {ticket.adminResponse && (
                  <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 space-y-1">
                    <span className="font-bold text-purple-300">Admin Response:</span>
                    <p className="leading-relaxed">{ticket.adminResponse}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
