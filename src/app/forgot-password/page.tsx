"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [responseMsg, setResponseMsg] = useState("");
  const [devPreviewUrl, setDevPreviewUrl] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to send reset link.");
      }
      setResponseMsg(
        data.message || "Check your email inbox for password reset instructions."
      );
      if (data.devPreviewUrl) setDevPreviewUrl(data.devPreviewUrl);
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#0B0E11] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Reset Your Password
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            Enter your registered email address to receive a secure password reset link.
          </p>
        </div>

        <div className="bg-[#181A20] py-8 px-5 sm:rounded-3xl sm:px-8 border border-slate-800 shadow-2xl">
          {submitted ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white">Check Your Email</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {responseMsg}
              </p>

              {devPreviewUrl && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-left space-y-1.5">
                  <p className="text-[11px] font-bold text-amber-300">
                    Local Mock Mail Preview (Hidden on Live Domain):
                  </p>
                  <Link
                    href={devPreviewUrl}
                    className="text-xs text-amber-400 underline break-all block"
                  >
                    Open Reset Password Link →
                  </Link>
                </div>
              )}

              <div className="pt-3">
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center justify-center px-5 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-white hover:bg-slate-700 transition"
                >
                  Return to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-1.5">
                  Account Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl bg-[#0B0E11] border border-slate-800 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:border-amber-400 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] py-3.5 px-4 rounded-xl text-xs font-extrabold uppercase tracking-wider text-black bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-400/20 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
