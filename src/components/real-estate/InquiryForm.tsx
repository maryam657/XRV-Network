"use client";

import { useState } from "react";
import { Mail, User, Phone, MessageSquare, Send, CheckCircle2, AlertCircle } from "lucide-react";

export default function InquiryForm({
  propertyId,
  propertyTitle,
}: {
  propertyId: string;
  propertyTitle: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(
    `Hello, I am interested in "${propertyTitle}" and would like to schedule a virtual tour and review due diligence documents.`
  );
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId, name, email, phone, message }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit inquiry");

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit inquiry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl">
      <h3 className="text-lg font-bold text-white mb-1">Inquire About This Property</h3>
      <p className="text-xs text-slate-400 mb-6">
        Submit your details to request consultation, pricing prospectus, and title deeds.
      </p>

      {submitted ? (
        <div className="text-center py-8 space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-white">Inquiry Received</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your inquiry has been stored in our database. An authorized property advisor will review and contact you.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="text-xs text-brand-sky hover:underline mt-2"
          >
            Send another inquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Your Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-brand-sky"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-brand-sky"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 0192"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-brand-sky"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Message</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-brand-sky"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-bold text-xs shadow-lg shadow-brand-blue/30 hover:opacity-95 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{loading ? "Submitting..." : "Send Property Inquiry"}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
}
