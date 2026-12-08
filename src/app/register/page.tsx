"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, User, Users, ArrowRight, AlertCircle, Eye, EyeOff, Send, CheckCircle2, Loader2 } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sendingHelp, setSendingHelp] = useState(false);
  const [helpStatus, setHelpStatus] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) {
      setReferralCode(ref.toUpperCase());
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setHelpStatus(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setError("Please accept the Terms of Service and Risk Disclosures.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          referralCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSendHelpEmail = async () => {
    setHelpStatus(null);
    if (!email || !email.includes("@")) {
      setHelpStatus({
        text: "Please type your email address in the Email field above so support can reply to you.",
        ok: false,
      });
      return;
    }

    setSendingHelp(true);
    try {
      const res = await fetch("/api/auth/register-help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName || "New User",
          email,
          errorMessage: error,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send help email.");
      setHelpStatus({ text: data.message, ok: true });
    } catch (err: any) {
      setHelpStatus({
        text: err?.message || "Failed to send email. Please use the email link below.",
        ok: false,
      });
    } finally {
      setSendingHelp(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-tech-grid relative">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-purple/15 blur-[120px] pointer-events-none rounded-full" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center p-0.5 shadow-lg shadow-brand-blue/30">
              <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center font-black text-xl text-brand-sky">
                X
              </div>
            </div>
            <span className="font-extrabold text-2xl text-white">
              XRV <span className="text-brand-sky">NETWORK</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-white">Create Your Account</h2>
          <p className="mt-2 text-xs text-slate-400">
            Join the digital and real estate ecosystem today
          </p>
        </div>

        <div className="mt-8 bg-slate-900/90 py-8 px-4 sm:rounded-3xl sm:px-10 border border-slate-800 shadow-2xl backdrop-blur-xl">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>

              <div className="pt-2 border-t border-red-500/20 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-red-200/80">
                  Still unable to create your account?
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSendHelpEmail}
                    disabled={sendingHelp}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-[11px] inline-flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    {sendingHelp ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>{sendingHelp ? "Sending..." : "Send Help Email"}</span>
                  </button>
                  <a
                    href={`mailto:support@xrvnetwork.com?subject=${encodeURIComponent(
                      "XRV Network Account Creation Help"
                    )}&body=${encodeURIComponent(
                      `Name: ${fullName || "N/A"}\nEmail: ${email || "N/A"}\nError: ${error}`
                    )}`}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] inline-flex items-center gap-1.5 border border-slate-700 transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Support App</span>
                  </a>
                </div>
              </div>

              {helpStatus && (
                <div
                  className={`p-2.5 rounded-xl text-[11px] flex items-start gap-2 ${
                    helpStatus.ok
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-200 border border-amber-500/30"
                  }`}
                >
                  {helpStatus.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  )}
                  <span>{helpStatus.text}</span>
                </div>
              )}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alexander Vance"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-1.5">
                  Password (Min 8 chars)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Must be at least 8 characters
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky transition"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Referral Code (Optional)
                </label>
                <span className="text-[10px] text-slate-500">e.g. XRVALEX7</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Users className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="SPONSOR REFERRAL CODE"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-brand-sky placeholder-slate-600 text-sm font-mono uppercase focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky transition"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-2.5 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded bg-navy-950 border-slate-800 text-brand-blue focus:ring-brand-blue"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="text-brand-sky hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/risk-disclosure" className="text-brand-sky hover:underline">
                    Risk Disclosure
                  </Link>
                  .
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 mt-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-blue via-brand-purple to-brand-violet hover:opacity-95 shadow-lg shadow-brand-blue/30 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>{loading ? "Creating Account..." : "Create Account & Enter"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand-sky hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">Loading form...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
