"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ShieldAlert,
  Users,
  UserPlus,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  TrendingUp,
  Building2,
  Smartphone,
  CreditCard,
  Mail,
  Send,
  Globe,
  Save,
  RefreshCw,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { getRoleBadgeColor } from "@/lib/rbac";

export default function AdminSettingsPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Go-Live Readiness & Test Email
  const [goLive, setGoLive] = useState<any>(null);
  const [testEmailTo, setTestEmailTo] = useState("");
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [testEmailMsg, setTestEmailMsg] = useState({ text: "", ok: true });

  // Official Bank, Easypaisa, JazzCash & Card Details
  const [bankForm, setBankForm] = useState({
    bankEnabled: true,
    bankName: "",
    bankAccountTitle: "",
    bankAccountNumber: "",
    bankBranchName: "",
    bankTransferNote: "",
    easypaisaEnabled: true,
    easypaisaTitle: "",
    easypaisaNumber: "",
    easypaisaNote: "",
    jazzcashEnabled: true,
    jazzcashTitle: "",
    jazzcashNumber: "",
    jazzcashNote: "",
    cardEnabled: true,
    cardProcessorName: "",
    cardMerchantTitle: "",
    cardMerchantId: "",
    cardSupportedBrands: "",
    cardNote: "",
  });
  const [bankLoading, setBankLoading] = useState(true);
  const [savingBank, setSavingBank] = useState(false);
  const [bankMsg, setBankMsg] = useState({ text: "", ok: true });

  // Provision Admin Modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("ADMIN");
  const [tempPass, setTempPass] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  // Change My Admin Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPassFields, setShowPassFields] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [passMsg, setPassMsg] = useState({ text: "", ok: true });

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/team");
      const data = await res.json();
      if (data.admins) setAdmins(data.admins);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGoLive = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings/go-live");
      const data = await res.json();
      if (data?.success) setGoLive(data);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchBankConfig = useCallback(async () => {
    setBankLoading(true);
    try {
      const res = await fetch("/api/admin/settings/payment-details");
      const data = await res.json();
      if (data?.config) {
        setBankForm({
          bankEnabled: Boolean(data.config.bankEnabled),
          bankName: data.config.bankName || "",
          bankAccountTitle: data.config.bankAccountTitle || "",
          bankAccountNumber: data.config.bankAccountNumber || "",
          bankBranchName: data.config.bankBranchName || "",
          bankTransferNote: data.config.bankTransferNote || "",
          easypaisaEnabled: Boolean(data.config.easypaisaEnabled),
          easypaisaTitle: data.config.easypaisaTitle || "",
          easypaisaNumber: data.config.easypaisaNumber || "",
          easypaisaNote: data.config.easypaisaNote || "",
          jazzcashEnabled: Boolean(data.config.jazzcashEnabled),
          jazzcashTitle: data.config.jazzcashTitle || "",
          jazzcashNumber: data.config.jazzcashNumber || "",
          jazzcashNote: data.config.jazzcashNote || "",
          cardEnabled: Boolean(data.config.cardEnabled),
          cardProcessorName: data.config.cardProcessorName || "",
          cardMerchantTitle: data.config.cardMerchantTitle || "",
          cardMerchantId: data.config.cardMerchantId || "",
          cardSupportedBrands: data.config.cardSupportedBrands || "",
          cardNote: data.config.cardNote || "",
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBankLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeam();
    fetchGoLive();
    fetchBankConfig();
  }, [fetchTeam, fetchGoLive, fetchBankConfig]);

  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBank(true);
    setBankMsg({ text: "", ok: true });
    try {
      const res = await fetch("/api/admin/settings/payment-details", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bankForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save bank details");
      setBankMsg({ text: data.message || "Official payment details saved!", ok: true });
      fetchGoLive();
    } catch (err: any) {
      setBankMsg({ text: err.message, ok: false });
    } finally {
      setSavingBank(false);
    }
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTestEmail(true);
    setTestEmailMsg({ text: "", ok: true });
    try {
      const res = await fetch("/api/admin/settings/go-live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: testEmailTo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Test email failed");
      setTestEmailMsg({ text: data.message, ok: true });
    } catch (err: any) {
      setTestEmailMsg({ text: err.message, ok: false });
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ text: "", ok: true });

    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName,
          role,
          temporaryPassword: tempPass,
          reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Provisioning failed");

      setMsg({ text: data.message, ok: true });
      setTimeout(() => {
        setShowInviteModal(false);
        setEmail("");
        setFullName("");
        setTempPass("");
        setReason("");
        fetchTeam();
      }, 1500);
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg({ text: "", ok: true });

    if (newPassword.length < 8) {
      setPassMsg({ text: "New password must be at least 8 characters long.", ok: false });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPassMsg({ text: "New password and confirm password do not match.", ok: false });
      return;
    }

    setChangingPass(true);
    try {
      const res = await fetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword: confirmNewPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password");

      setPassMsg({ text: data.message || "Admin password updated successfully!", ok: true });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err: any) {
      setPassMsg({ text: err.message, ok: false });
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-purple-400" />
            Live Website Settings, Official Bank Details & Team
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Configure Official Receiving Accounts, Verify Live Email Delivery & Check Launch Readiness
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            fetchGoLive();
            fetchBankConfig();
          }}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Re-Check Readiness</span>
        </button>
      </div>

      {/* SECTION 0: CHANGE MY ADMIN PASSWORD */}
      <form
        onSubmit={handleChangeAdminPassword}
        className="p-6 rounded-3xl bg-[#12161C] border border-purple-500/25 shadow-xl space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-purple-400" />
              <span>Change My Admin Password</span>
            </h2>
            <p className="text-xs text-white/50 mt-1">
              Update your Admin Panel login password anytime. Takes effect immediately and is logged in the audit trail.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPassFields(!showPassFields)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 flex items-center gap-1.5 self-start sm:self-auto"
          >
            {showPassFields ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPassFields ? "Hide Passwords" : "Show Passwords"}</span>
          </button>
        </div>

        {passMsg.text && (
          <div
            className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
              passMsg.ok
                ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                : "bg-red-500/10 text-red-300 border border-red-500/30"
            }`}
          >
            {passMsg.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{passMsg.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider block mb-1.5">
              Current Password
            </label>
            <input
              type={showPassFields ? "text" : "password"}
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full min-h-[44px] bg-[#080B0E] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider block mb-1.5">
              New Password (Min 8 chars)
            </label>
            <input
              type={showPassFields ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 characters"
              className="w-full min-h-[44px] bg-[#080B0E] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-white/60 uppercase tracking-wider block mb-1.5">
              Confirm New Password
            </label>
            <input
              type={showPassFields ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Repeat new password"
              className="w-full min-h-[44px] bg-[#080B0E] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={changingPass}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-purple-600/25 transition disabled:opacity-50"
          >
            {changingPass ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>{changingPass ? "Updating Password..." : "Update Admin Password"}</span>
          </button>
        </div>
      </form>

      {/* SECTION 1: GO-LIVE READINESS & LIVE EMAIL TESTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Readiness Checklist */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#12161C] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-400" />
              <span>Internet Launch Readiness</span>
            </h2>
            {goLive && (
              <span
                className={`text-xs font-mono font-bold px-3 py-1 rounded-full ${
                  goLive.readyCount === goLive.totalChecks
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                }`}
              >
                {goLive.readyCount} / {goLive.totalChecks} Ready
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {(goLive?.checks || []).map((chk: any) => (
              <div
                key={chk.id}
                className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                  chk.ready
                    ? "bg-emerald-500/5 border-emerald-500/25"
                    : "bg-amber-500/5 border-amber-500/25"
                }`}
              >
                {chk.ready ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white">{chk.label}</p>
                  <p className="text-[11px] text-white/60 mt-0.5 break-words">{chk.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Email Verification Tester */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#12161C] border border-white/10 shadow-xl flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Mail className="w-5 h-5 text-amber-400" />
                <span>Email Delivery Tester</span>
              </h2>
              <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-white/5 text-amber-300 border border-white/10">
                {goLive?.emailStatus?.provider || "mock"}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#080B0E] border border-white/5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white/40">Sender Name:</span>
                <span className="text-white font-semibold">{goLive?.emailStatus?.fromName || "XRV Network"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">From Address:</span>
                <span className="text-emerald-400 font-mono">{goLive?.emailStatus?.fromEmail || "support@xrvnetwork.com"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Mode:</span>
                <span className={goLive?.emailStatus?.isLive ? "text-emerald-400 font-bold" : "text-amber-300 font-bold"}>
                  {goLive?.emailStatus?.isLive ? "LIVE DELIVERY" : "LOCAL MOCK"}
                </span>
              </div>
            </div>

            <form onSubmit={handleSendTestEmail} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-white/70 block mb-1.5">
                  Send Test Email To (Gmail / Any Inbox)
                </label>
                <input
                  type="email"
                  required
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  placeholder="your-email@gmail.com"
                  className="w-full min-h-[44px] bg-[#080B0E] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                disabled={sendingTestEmail}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {sendingTestEmail ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Send Live Test Email</span>
              </button>
            </form>

            {testEmailMsg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  testEmailMsg.ok
                    ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                    : "bg-red-500/10 text-red-300 border border-red-500/30"
                }`}
              >
                {testEmailMsg.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{testEmailMsg.text}</span>
              </div>
            )}
          </div>

          <p className="text-[11px] text-white/40 leading-relaxed">
            Supports <strong>SMTP</strong> (Hostinger / Zoho / Brevo / cPanel / Gmail App Password), <strong>Resend</strong>, and <strong>Brevo API</strong> configured cleanly in <code className="text-amber-300">.env</code>.
          </p>
        </div>
      </div>

      {/* SECTION 2: OFFICIAL BANK, EASYPAISA, JAZZCASH & CARD DETAILS */}
      <form
        onSubmit={handleSaveBankDetails}
        className="p-6 rounded-3xl bg-[#12161C] border border-amber-500/20 shadow-xl space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-400" />
              <span>Official Receiving Bank, Easypaisa, JazzCash & Card Details</span>
            </h2>
            <p className="text-xs text-white/50 mt-1">
              These exact details are shown live to users when they buy USDT on the Trade Desk & Order Payment screens.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingBank || bankLoading}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
          >
            {savingBank ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Official Bank Details</span>
          </button>
        </div>

        {bankMsg.text && (
          <div
            className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
              bankMsg.ok
                ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                : "bg-red-500/10 text-red-300 border border-red-500/30"
            }`}
          >
            {bankMsg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>{bankMsg.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bank Transfer */}
          <div className="p-5 rounded-2xl bg-[#080B0E] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-400" />
                <span>Official Bank Account (IBAN)</span>
              </h3>
              <label className="flex items-center gap-2 text-xs text-white/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bankForm.bankEnabled}
                  onChange={(e) => setBankForm({ ...bankForm, bankEnabled: e.target.checked })}
                  className="rounded"
                />
                <span>Active</span>
              </label>
            </div>
            <div className="space-y-2.5">
              <div>
                <label className="text-[11px] text-white/50 block mb-1">Bank Name</label>
                <input
                  type="text"
                  value={bankForm.bankName}
                  onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                  placeholder="e.g. Meezan Bank Limited / HBL / UBL"
                  className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-[11px] text-white/50 block mb-1">Account Title</label>
                <input
                  type="text"
                  value={bankForm.bankAccountTitle}
                  onChange={(e) => setBankForm({ ...bankForm, bankAccountTitle: e.target.value })}
                  placeholder="Official Company / Account Holder Name"
                  className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-[11px] text-white/50 block mb-1">Account Number / IBAN</label>
                <input
                  type="text"
                  value={bankForm.bankAccountNumber}
                  onChange={(e) => setBankForm({ ...bankForm, bankAccountNumber: e.target.value })}
                  placeholder="PK00XXXX0000000000000000"
                  className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-[11px] text-white/50 block mb-1">Branch Name</label>
                <input
                  type="text"
                  value={bankForm.bankBranchName}
                  onChange={(e) => setBankForm({ ...bankForm, bankBranchName: e.target.value })}
                  placeholder="City / Branch"
                  className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Easypaisa & JazzCash */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[#080B0E] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>Easypaisa Official Account</span>
                </h3>
                <label className="flex items-center gap-2 text-xs text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bankForm.easypaisaEnabled}
                    onChange={(e) => setBankForm({ ...bankForm, easypaisaEnabled: e.target.checked })}
                  />
                  <span>Active</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-white/50 block mb-1">Account Title</label>
                  <input
                    type="text"
                    value={bankForm.easypaisaTitle}
                    onChange={(e) => setBankForm({ ...bankForm, easypaisaTitle: e.target.value })}
                    className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-white/50 block mb-1">Easypaisa Number</label>
                  <input
                    type="text"
                    value={bankForm.easypaisaNumber}
                    onChange={(e) => setBankForm({ ...bankForm, easypaisaNumber: e.target.value })}
                    placeholder="03XX-XXXXXXX"
                    className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#080B0E] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-red-400" />
                  <span>JazzCash Official Account</span>
                </h3>
                <label className="flex items-center gap-2 text-xs text-white/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bankForm.jazzcashEnabled}
                    onChange={(e) => setBankForm({ ...bankForm, jazzcashEnabled: e.target.checked })}
                  />
                  <span>Active</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-white/50 block mb-1">Account Title</label>
                  <input
                    type="text"
                    value={bankForm.jazzcashTitle}
                    onChange={(e) => setBankForm({ ...bankForm, jazzcashTitle: e.target.value })}
                    className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-white/50 block mb-1">JazzCash Number</label>
                  <input
                    type="text"
                    value={bankForm.jazzcashNumber}
                    onChange={(e) => setBankForm({ ...bankForm, jazzcashNumber: e.target.value })}
                    placeholder="03XX-XXXXXXX"
                    className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-red-300 font-mono focus:outline-none focus:border-red-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card Gateway */}
          <div className="md:col-span-2 p-5 rounded-2xl bg-[#080B0E] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-400" />
                <span>Debit / Credit Card Merchant Details</span>
              </h3>
              <label className="flex items-center gap-2 text-xs text-white/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bankForm.cardEnabled}
                  onChange={(e) => setBankForm({ ...bankForm, cardEnabled: e.target.checked })}
                />
                <span>Active</span>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-white/50 block mb-1">Gateway / Processor Name</label>
                <input
                  type="text"
                  value={bankForm.cardProcessorName}
                  onChange={(e) => setBankForm({ ...bankForm, cardProcessorName: e.target.value })}
                  className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-white/50 block mb-1">Merchant Title</label>
                <input
                  type="text"
                  value={bankForm.cardMerchantTitle}
                  onChange={(e) => setBankForm({ ...bankForm, cardMerchantTitle: e.target.value })}
                  className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-white/50 block mb-1">Merchant ID</label>
                <input
                  type="text"
                  value={bankForm.cardMerchantId}
                  onChange={(e) => setBankForm({ ...bankForm, cardMerchantId: e.target.value })}
                  className="w-full min-h-[42px] bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-blue-300 font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* SECTION 3: ADMIN TEAM TABLE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-400" />
            Administrative Team Members ({admins.length})
          </h2>

          <button
            onClick={() => {
              setShowInviteModal(true);
              setMsg({ text: "", ok: true });
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            Provision Admin
          </button>
        </div>

        <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-16 flex justify-center items-center text-white/40">
              <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
              <span className="text-xs font-mono">Loading administrative team...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                  <tr>
                    <th className="py-4 px-6">Admin Name</th>
                    <th className="py-4 px-4">Email</th>
                    <th className="py-4 px-4">Assigned Role</th>
                    <th className="py-4 px-4">2FA Status</th>
                    <th className="py-4 px-6">Provisioned Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {admins.map((adm) => (
                    <tr key={adm.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6 font-bold text-white">{adm.fullName}</td>
                      <td className="py-4 px-4 font-mono text-white/60">{adm.email}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${getRoleBadgeColor(
                            adm.role
                          )}`}
                        >
                          {adm.role.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {adm.isTotpEnabled ? (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">
                            TOTP Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 font-semibold">
                            Email OTP
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 font-mono text-white/40 text-[11px]">
                        {new Date(adm.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 4: SECURITY AND RATE PARAMETERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            XRV Token Platform Valuation
          </h2>
          <div className="p-4 rounded-2xl bg-white/5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Current Valuation:</span>
              <span className="font-mono font-bold text-emerald-400">1 XRV = 1.000000 USDT</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Change Notice Period:</span>
              <span className="font-mono text-white">24 Hours Required</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Reserves Peg:</span>
              <span className="text-white">≥ 100% Liquid On-Chain USDT</span>
            </div>
          </div>
          <p className="text-[11px] text-white/40 leading-relaxed">
            Every rate change is recorded with old/new values and a mandatory 24h notice period before activation.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-400" />
            Admin Security & Session Hardening
          </h2>
          <div className="p-4 rounded-2xl bg-white/5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Inactivity Session Timeout:</span>
              <span className="font-mono text-white font-bold">30 Minutes</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Two-Factor Authentication:</span>
              <span className="text-emerald-400 font-bold">MANDATORY (TOTP / Email OTP)</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Lockout Policy:</span>
              <span className="text-white">60s Lockout after 5 Failures</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Audit Logging:</span>
              <span className="text-purple-300 font-bold">Append-Only Immutability</span>
            </div>
          </div>
        </div>
      </div>

      {/* PROVISION ADMIN MODAL */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <form
            onSubmit={handleProvision}
            className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-400" />
                Provision Administrative User
              </h3>
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="text-white/40 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Asad Compliance"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="compliance@yourdomain.com"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Assigned RBAC Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value="ADMIN">ADMIN (Operations Manager)</option>
                <option value="FINANCE_ADMIN">FINANCE_ADMIN (Treasury & Ledger)</option>
                <option value="KYC_REVIEWER">KYC_REVIEWER (Identity Compliance)</option>
                <option value="LISTING_MODERATOR">LISTING_MODERATOR (Real Estate Deals)</option>
                <option value="SUPPORT_AGENT">SUPPORT_AGENT (Customer Service)</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN (Full Platform Authority)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">Temporary Password</label>
              <input
                type="text"
                required
                value={tempPass}
                onChange={(e) => setTempPass(e.target.value)}
                placeholder="StrongPass!2026"
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/70">
                Administrative Reason <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for onboarding new admin..."
                className="w-full bg-[#080B0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {msg.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  msg.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                }`}
              >
                {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {msg.text}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/70 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Provision Account"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
