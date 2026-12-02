"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, Mail, ArrowRight, Eye, EyeOff, ShieldCheck, AlertCircle, KeyRound, Sparkles } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 2FA state
  const [requires2FA, setRequires2FA] = useState(false);
  const [totpCode, setTotpCode] = useState("");

  // Rate limiting simulation tracker
  const [failedAttempts, setFailedAttempts] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (failedAttempts >= 5) {
      setError("Too many failed attempts. Workstation temporarily rate-limited for 60 seconds.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, totpCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFailedAttempts((prev) => prev + 1);
        throw new Error(data.error || "Invalid credentials.");
      }

      if (data.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        return;
      }

      // Successful authentication: redirect based on role
      if (data.user?.role === "ADMIN") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (accEmail: string, accPass: string) => {
    setEmail(accEmail);
    setPassword(accPass);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-tech-grid relative text-slate-100">
      {/* Background ambient fintech glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] bg-brand-gold/10 blur-[130px] pointer-events-none rounded-full" />

      {/* 390px mobile-first container container */}
      <div className="w-full max-w-[420px] mx-auto relative z-10">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center space-x-2.5 mb-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-brand-blue flex items-center justify-center p-0.5 shadow-lg shadow-amber-500/20">
              <div className="w-full h-full bg-[#0B0E11] rounded-[10px] flex items-center justify-center font-black text-xl text-amber-400">
                X
              </div>
            </div>
            <span className="font-black text-2xl tracking-wider text-white">
              XRV <span className="text-amber-400">NETWORK</span>
            </span>
          </Link>
          <h2 className="text-xl font-bold tracking-tight text-white">Sign In to Workstation</h2>
          <p className="mt-1 text-xs text-slate-400">
            Existing verified accounts only (Email or Phone + Password)
          </p>
        </div>

        <div className="bg-[#181A20] py-7 px-5 sm:px-8 rounded-3xl border border-slate-800 shadow-2xl backdrop-blur-xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2.5 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {requires2FA ? (
            /* 2FA Verification Sheet */
            <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-200">
              <div className="text-center space-y-2 py-2">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">Two-Factor Authentication</h3>
                <p className="text-xs text-slate-400">
                  Enter the 6-digit verification code from your Google Authenticator or mobile app.
                </p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="000000"
                  className="w-full text-center tracking-[10px] text-2xl font-mono py-3.5 rounded-xl bg-[#0B0E11] border border-slate-700 text-amber-400 focus:outline-none focus:border-amber-400 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading || totpCode.length !== 6}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-400/20 transition disabled:opacity-50"
              >
                {loading ? "Verifying Token..." : "Confirm & Enter Dashboard"}
              </button>

              <button
                type="button"
                onClick={() => setRequires2FA(false)}
                className="w-full text-center text-xs text-slate-400 hover:text-white transition"
              >
                Back to password sign-in
              </button>
            </form>
          ) : (
            /* Primary Credentials Form */
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Email or Phone
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com or mobile"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0B0E11] border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] text-amber-400 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#0B0E11] border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-[#0B0E11] border-slate-800 text-amber-400 focus:ring-amber-400"
                  />
                  <span className="text-[11px]">Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-400/20 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <span>{loading ? "Authenticating..." : "Log In to Account"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Demo Accounts for Immediate Testing */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-2.5 text-center">
              Quick Test Credentials (Mock Seeded):
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <button
                type="button"
                onClick={() => handleQuickFill("maryamrafique211@gmail.com", "DemoPass123!")}
                className="py-1.5 px-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-semibold truncate transition text-center"
                title="Maryam Admin"
              >
                Maryam (Admin)
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("admin@xrvnetwork.com", "AdminSecure2025!")}
                className="py-1.5 px-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold truncate transition text-center"
                title="System Admin"
              >
                Sys Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("alex@xrvnetwork.com", "DemoPass123!")}
                className="py-1.5 px-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-brand-sky font-semibold truncate transition text-center"
                title="Demo Broker"
              >
                Alex (Broker)
              </button>
            </div>
          </div>
        </div>

        {/* Regulatory Risk Disclaimer */}
        <div className="mt-4 text-center text-[11px] text-slate-500">
          Digital asset prices can change. No profit is promised.
        </div>
      </div>
    </div>
  );
}
