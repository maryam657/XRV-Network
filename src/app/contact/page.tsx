"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MessageSquare, Send, CheckCircle2, AlertCircle, MapPin, Globe, Headphones } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [ticketNum, setTicketNum] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, priority }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit support ticket");

      setSuccess(true);
      setTicketNum(data.ticket?.ticketNumber || "XRV-TK-XXXX");
    } catch (err: any) {
      setError(err.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
            Support & Communications
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            Customer Support & Inquiries
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Have questions regarding token mechanics, property syndications, or account verification? Submit a ticket to our desk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact Details */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-brand-sky flex items-center justify-center">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Dedicated Helpdesk</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tickets submitted are saved into our database. You can track status and administrator responses on your user dashboard.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-brand-purple flex items-center justify-center">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Direct Email Channels</h3>
              <div className="space-y-2 text-xs">
                <div className="text-slate-400">General: <span className="text-white">support@xrvnetwork.com</span></div>
                <div className="text-slate-400">Real Estate: <span className="text-white">properties@xrvnetwork.com</span></div>
                <div className="text-slate-400">Institutional: <span className="text-white">corporate@xrvnetwork.com</span></div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Service Commitment</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Proposed 24/7 coverage operates under standard business hours during this local development prototype phase.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl">
              <h3 className="text-2xl font-bold text-white mb-2">Submit a Support Request</h3>
              <p className="text-xs text-slate-400 mb-6">
                Fill in the details below. Our administrative team monitors inquiries in the admin panel.
              </p>

              {success ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-white">Ticket Submitted Successfully!</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Your support ticket reference is <span className="text-brand-sky font-mono font-bold">{ticketNum}</span>. It is recorded in the database.
                  </p>
                  <div className="pt-4 flex justify-center gap-4">
                    <button
                      onClick={() => {
                        setSuccess(false);
                        setMessage("");
                        setSubject("");
                      }}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-white hover:bg-slate-700 transition"
                    >
                      Submit Another Ticket
                    </button>
                    <Link
                      href="/dashboard/support"
                      className="px-5 py-2.5 rounded-xl bg-brand-blue text-xs font-semibold text-white hover:bg-blue-600 transition"
                    >
                      View in Dashboard
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Your Full Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Elena Rostova"
                        className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="elena@example.com"
                        className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-300 mb-1">Subject</label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Topic of inquiry"
                        className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Priority</label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Message Details</label>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please provide details regarding your question, property inquiry, or support request..."
                      className="w-full p-4 rounded-xl bg-navy-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-brand-sky"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-blue via-brand-purple to-brand-violet text-white font-bold text-xs shadow-lg shadow-brand-blue/30 hover:opacity-95 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <span>{loading ? "Sending..." : "Submit Support Ticket"}</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
