"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldAlert,
  Lock,
  Mail,
  KeyRound,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  // Step 1: Credentials | Step 2: Mandatory 2FA
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [twoFaCode, setTwoFaCode] = useState("");
  const [ticket, setTicket] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminRole, setAdminRole] = useState("");
  const [verificationChannel, setVerificationChannel] = useState<"TOTP" | "EMAIL_OTP">("TOTP");
  const [emailStatus, setEmailStatus] = useState<{
    sent: boolean;
    provider: string;
    isLive: boolean;
    error?: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);

  // Step 1: Submit credentials
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (attempts >= 5) {
      setError("Too many failed attempts. Temporary security lockout for 60 seconds.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAttempts((prev) => prev + 1);
        setError(data.error || "Administrative authentication failed");
        return;
      }

      if (data.requires2FA === false) {
        window.location.href = "/admin";
        return;
      }

      setTicket(data.ticket);
      setAdminName(data.fullName || "Admin");
      setAdminRole(data.role || "ADMIN");
      setVerificationChannel(data.verificationChannel === "EMAIL_OTP" ? "EMAIL_OTP" : "TOTP");
      setEmailStatus({
        sent: Boolean(data.emailSent),
        provider: String(data.emailProvider || "mock"),
        isLive: Boolean(data.emailIsLive),
        error: data.emailError,
      });
      setStep(2);
    } catch {
      setError("Network error connecting to administrative security gateway.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Submit 2FA Code
  const handle2FaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/auth/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket, code: twoFaCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid 2FA authentication code");
        return;
      }

      // Hard navigation to refresh admin layout state
      window.location.href = "/admin";
    } catch {
      setError("Failed to verify 2FA token.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B0E] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Testnet Security Banner */}
      <div className="mb-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
        <ShieldAlert className="w-4 h-4" />
        <span>RESTRICTED ACCESS · AUTHORIZED PERSONNEL ONLY</span>
      </div>

      <div className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10 backdrop-blur-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-purple-600/30">
            <Lock className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">XRV ADMIN GATEWAY</h1>
          <p className="text-xs text-white/50 mt-1 font-mono uppercase tracking-wider">
            Enterprise Management & RBAC Security
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-300 text-sm animate-shake">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-200">Security Warning</p>
              <p className="text-xs text-red-300/80 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* STEP 1: PASSWORD FORM */}
        {step === 1 && (
          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                Admin Work Email
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@xrvnetwork.com"
                  className="w-full bg-[#080B0E] border border-white/10 rounded-2xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-mono"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#080B0E] border border-white/10 rounded-2xl pl-12 pr-12 py-3.5 text-white text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || attempts >= 5}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  Proceed to 2FA Authentication
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: MANDATORY 2FA CODE FORM */}
        {step === 2 && (
          <form onSubmit={handle2FaSubmit} className="space-y-6 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60">Identified Admin:</span>
                <span className="font-bold text-white">{adminName}</span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="text-white/60">Assigned RBAC Role:</span>
                <span className="font-mono text-purple-300 font-bold">{adminRole}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center justify-between">
                <span>Enter 6-Digit TOTP Token</span>
                <span className="text-amber-400 text-[11px]">Mandatory 2FA</span>
              </label>
              <div className="relative">
                <KeyRound className="w-5 h-5 text-purple-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  autoFocus
                  value={twoFaCode}
                  onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full bg-[#080B0E] border border-purple-500/40 rounded-2xl pl-12 pr-4 py-3.5 text-white text-center tracking-[0.5em] font-mono text-xl focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                />
              </div>
              <p className="text-[11px] text-white/50 mt-1">
                {verificationChannel === "EMAIL_OTP"
                  ? "Enter the 6-digit one-time verification code sent to your admin email address."
                  : "Enter the 6-digit code from your Google Authenticator / TOTP app."}
              </p>

              {verificationChannel === "EMAIL_OTP" && emailStatus && (
                <div
                  className={`mt-2 p-3 rounded-xl text-[11px] leading-relaxed border ${
                    emailStatus.sent && emailStatus.isLive
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-200"
                  }`}
                >
                  {emailStatus.sent && emailStatus.isLive ? (
                    <span>
                      ✅ 6-digit verification code sent to <strong>{email}</strong> via{" "}
                      <strong>{emailStatus.provider.toUpperCase()}</strong>. Check Inbox & Spam.
                    </span>
                  ) : !emailStatus.isLive ? (
                    <span>
                      ⚠️ Email delivery is in <strong>{emailStatus.provider.toUpperCase()}</strong> mode (not live). Add{" "}
                      <code>EMAIL_PROVIDER=smtp</code> + Gmail App Password (<code>SMTP_PASS</code>) in Netlify Keys and secrets and redeploy without cache.
                    </span>
                  ) : (
                    <span>
                      ❌ Could not send 2FA email via {emailStatus.provider.toUpperCase()}:{" "}
                      <strong>{emailStatus.error || "Check SMTP_USER / SMTP_PASS in Netlify."}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setTwoFaCode("");
                }}
                className="w-1/3 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold transition-all"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading || twoFaCode.length < 6}
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Verify & Enter Admin Panel
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Security Footer Notice */}
      <div className="mt-8 text-center text-xs text-white/40 space-y-1">
        <p>🔒 Protected by 2FA verification, HTTP-only sessions, and immutable admin audit logging.</p>
      </div>
    </div>
  );
}
