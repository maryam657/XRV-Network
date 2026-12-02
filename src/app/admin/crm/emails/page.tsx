"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Send,
  Smartphone,
  Monitor,
  Bold,
  Link as LinkIcon,
  Sparkles,
  Users,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  UserPlus,
  X,
  Eye,
  Loader2,
  MousePointerClick,
} from "lucide-react";

const PROMO_TEMPLATES = [
  {
    id: "promo_app",
    label: "📲 Promote XRV Network App",
    subject: "Hi {{first_name}}, experience the XRV Network app on your phone",
    bodyHtml: `<p>Hi {{first_name}},</p>
<p>The new <b>XRV Network mobile web app</b> is live on Android, iOS, and desktop. Manage your USDT/XRV wallet, explore verified real estate deals, and settle P2P orders seamlessly from any device.</p>
<p><b>What you can do right now:</b></p>
<ul>
  <li>Install XRV Network directly to your home screen for fast access</li>
  <li>Buy or Sell USDT with JazzCash, EasyPaisa, IBAN Bank Transfer, or Cards</li>
  <li>Track verified property opportunities and single-level affiliate deals</li>
</ul>`,
    ctaText: "Open XRV Network App",
    ctaUrl: "https://xrvnetwork.com/funds/trade",
  },
  {
    id: "real_estate",
    label: "🏡 New Real Estate Listings",
    subject: "{{first_name}}, explore verified property listings on XRV Network",
    bodyHtml: `<p>Hello {{first_name}},</p>
<p>New audited residential and commercial property listings have just been approved on the <b>XRV Network Marketplace</b>. All transactions run through double-entry platform escrow.</p>`,
    ctaText: "Browse Marketplace",
    ctaUrl: "https://xrvnetwork.com/real-estate",
  },
  {
    id: "p2p_desk",
    label: "⚡ Instant P2P USDT Desk",
    subject: "Fast USDT settlement via JazzCash & EasyPaisa for {{first_name}}",
    bodyHtml: `<p>Hi {{first_name}},</p>
<p>Our <b>P2P Buy & Sell Desk</b> supports fast order matching with live rate locking and multiple local settlement channels.</p>`,
    ctaText: "Launch P2P Desk",
    ctaUrl: "https://xrvnetwork.com/funds/trade",
  },
];

function CrmEmailsContent() {
  const searchParams = useSearchParams();
  const initialUserId = searchParams?.get("userId") || "";
  const initialUserIdsParam = searchParams?.get("userIds") || "";
  const initialSegmentId = searchParams?.get("segmentId") || "";

  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [segments, setSegments] = useState<any[]>([]);
  const [segmentUserMap, setSegmentUserMap] = useState<Record<string, string[]>>({});
  const [adminEmail, setAdminEmail] = useState("");
  const [adminId, setAdminId] = useState("");
  const [providerMode, setProviderMode] = useState("mock");

  // Audience State
  const [targetType, setTargetType] = useState<"SINGLE" | "SELECTED" | "SEGMENT" | "ALL">(
    initialUserId
      ? "SINGLE"
      : initialUserIdsParam
      ? "SELECTED"
      : initialSegmentId
      ? "SEGMENT"
      : "ALL"
  );
  const [selectedUserId, setSelectedUserId] = useState(initialUserId);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>(
    initialUserIdsParam ? initialUserIdsParam.split(",").filter(Boolean) : []
  );
  const [selectedSegmentId, setSelectedSegmentId] = useState(initialSegmentId);

  // Compose Fields
  const [fromName, setFromName] = useState("XRV Network");
  const [fromEmail, setFromEmail] = useState("support@xrvnetwork.com");
  const [replyTo, setReplyTo] = useState("support@xrvnetwork.com");
  const [subject, setSubject] = useState(PROMO_TEMPLATES[0].subject);
  const [bodyHtml, setBodyHtml] = useState(PROMO_TEMPLATES[0].bodyHtml);
  const [ctaText, setCtaText] = useState(PROMO_TEMPLATES[0].ctaText);
  const [ctaUrl, setCtaUrl] = useState(PROMO_TEMPLATES[0].ctaUrl);
  const [fallbackFirstName, setFallbackFirstName] = useState("there");
  const [scheduledAt, setScheduledAt] = useState("");

  // Preview & Actions UI State
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    fetchEmailData();
  }, []);

  const fetchEmailData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/crm/emails");
      if (res.ok) {
        const json = await res.json();
        setCampaigns(json.campaigns || []);
        setUsers(json.users || []);
        setSegments(json.segments || []);
        setSegmentUserMap(json.segmentUserMap || {});
        setAdminEmail(json.adminEmail || "");
        setAdminId(json.adminId || "");
        setProviderMode(json.providerMode || "mock");

        if (!selectedUserId && json.users?.length > 0) {
          setSelectedUserId(json.users[0].id);
        }
        if (!selectedSegmentId && json.segments?.length > 0) {
          setSelectedSegmentId(json.segments[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to fetch CRM emails:", err);
    } finally {
      setLoading(false);
    }
  };

  // Compute live audience eligibility counts
  const resolvedTargetUsers = (() => {
    if (targetType === "SINGLE") {
      return users.filter((u) => u.id === selectedUserId);
    }
    if (targetType === "SELECTED") {
      const set = new Set(selectedUserIds);
      return users.filter((u) => set.has(u.id));
    }
    if (targetType === "SEGMENT") {
      const ids = new Set(segmentUserMap[selectedSegmentId] || []);
      return users.filter((u) => ids.has(u.id));
    }
    return users;
  })();

  const eligibleUsers = resolvedTargetUsers.filter((u) => u.isEligible);
  const skippedUsers = resolvedTargetUsers.filter((u) => !u.isEligible);

  const applyTemplate = (tpl: (typeof PROMO_TEMPLATES)[number]) => {
    setSubject(tpl.subject);
    setBodyHtml(tpl.bodyHtml);
    setCtaText(tpl.ctaText);
    setCtaUrl(tpl.ctaUrl);
  };

  const insertFormatting = (snippet: string) => {
    setBodyHtml((prev) => `${prev}\n${snippet}`);
  };

  const handleInsertLink = () => {
    const text = prompt("Link display text:", "Learn more");
    const url = prompt("Destination URL:", "https://xrvnetwork.com");
    if (text && url) {
      insertFormatting(`<a href="${url}" style="color:#38bdf8; text-decoration:underline;">${text}</a>`);
    }
  };

  const handleSendTest = async () => {
    setFeedback(null);
    setTesting(true);
    try {
      const res = await fetch("/api/admin/crm/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SEND_TEST",
          subject,
          bodyHtml,
          fromName,
          fromEmail,
          replyTo,
          ctaText,
          ctaUrl,
          fallbackFirstName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Test failed");
      setFeedback({
        text: `Test email dispatched via ${providerMode.toUpperCase()} provider to ${json.sentTo}`,
        ok: true,
      });
    } catch (err: any) {
      setFeedback({ text: err.message, ok: false });
    } finally {
      setTesting(false);
    }
  };

  const handleCommitCampaign = async () => {
    setFeedback(null);
    setSending(true);
    try {
      const targetUserIds =
        targetType === "SINGLE"
          ? [selectedUserId]
          : targetType === "SELECTED"
          ? selectedUserIds
          : [];

      const res = await fetch("/api/admin/crm/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_CAMPAIGN",
          subject,
          bodyHtml,
          fromName,
          fromEmail,
          replyTo,
          ctaText,
          ctaUrl,
          fallbackFirstName,
          targetType,
          userIds: targetUserIds,
          segmentId: targetType === "SEGMENT" ? selectedSegmentId : null,
          scheduledAt: scheduledAt || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Send failed");

      setShowConfirmModal(false);
      setFeedback({
        text:
          json.campaign.status === "PENDING_APPROVAL"
            ? `Campaign queued for 2nd-admin approval (>500 recipients).`
            : json.campaign.status === "SCHEDULED"
            ? `Campaign scheduled for ${new Date(json.campaign.scheduledAt).toLocaleString()}.`
            : `Campaign dispatched: ${json.campaign.sentCount} sent, ${json.campaign.skippedCount} skipped.`,
        ok: true,
      });
      fetchEmailData();
    } catch (err: any) {
      setShowConfirmModal(false);
      setFeedback({ text: err.message, ok: false });
    } finally {
      setSending(false);
    }
  };

  const handleApproveCampaign = async (campaignId: string) => {
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/crm/emails", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE_CAMPAIGN", campaignId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Approval failed");
      setFeedback({
        text: `Campaign approved & dispatched: ${json.campaign.sentCount} sent.`,
        ok: true,
      });
      fetchEmailData();
    } catch (err: any) {
      setFeedback({ text: err.message, ok: false });
    }
  };

  const toggleMultiUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const sampleFirstName =
    eligibleUsers[0]?.fullName?.split(" ")[0] || fallbackFirstName || "there";
  const previewSubject = subject.replace(/\{\{\s*first_name\s*\}\}/gi, sampleFirstName);
  const previewBody = bodyHtml.replace(/\{\{\s*first_name\s*\}\}/gi, sampleFirstName);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Mail className="w-6 h-6 text-brand-blue" />
            Promotional Email Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Promote the XRV Network app and verified opportunities to opted-in Gmail & email subscribers with compliance guardrails.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
            PROVIDER: {providerMode.toUpperCase()}
          </span>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            feedback.ok
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/30 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1-Click App Promotion Templates */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Quick App Promotion Templates
        </div>
        <div className="flex flex-wrap gap-2">
          {PROMO_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition"
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Compose Form (Left 7) + Mobile/Desktop Preview (Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COMPOSE FORM */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-5">
          {/* Audience Target Selector */}
          <div className="space-y-3 pb-4 border-b border-slate-800">
            <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-sky" /> Target Audience
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "ALL", label: "All Eligible" },
                { id: "SINGLE", label: "Single User" },
                { id: "SELECTED", label: "Ticked Users" },
                { id: "SEGMENT", label: "Saved Segment" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetType(opt.id as any)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition ${
                    targetType === opt.id
                      ? "bg-brand-blue text-white border-brand-blue"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {targetType === "SINGLE" && (
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-blue"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.email}) {u.isEligible ? "✓ Eligible" : `— Skip: ${u.skipReason}`}
                  </option>
                ))}
              </select>
            )}

            {targetType === "SELECTED" && (
              <div className="max-h-40 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl p-2 space-y-1">
                {users.map((u) => (
                  <label
                    key={u.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-slate-900 cursor-pointer text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(u.id)}
                        onChange={() => toggleMultiUser(u.id)}
                        className="rounded border-slate-700 text-brand-blue"
                      />
                      <span className="text-slate-200 truncate">{u.fullName}</span>
                      <span className="text-slate-500 font-mono truncate">{u.email}</span>
                    </div>
                    {!u.isEligible && (
                      <span className="text-[10px] text-amber-400 shrink-0">{u.skipReason}</span>
                    )}
                  </label>
                ))}
              </div>
            )}

            {targetType === "SEGMENT" && (
              <select
                value={selectedSegmentId}
                onChange={(e) => setSelectedSegmentId(e.target.value)}
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-blue"
              >
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({(segmentUserMap[s.id] || []).length} matched)
                  </option>
                ))}
              </select>
            )}

            {/* Pre-Send Recipient Counter Banner */}
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="text-blue-200 font-semibold">
                This will be sent to <strong className="text-white">{eligibleUsers.length}</strong>{" "}
                {eligibleUsers.length === 1 ? "user" : "users"}
              </span>
              {skippedUsers.length > 0 && (
                <span className="text-[11px] text-amber-300">
                  ({skippedUsers.length} auto-skipped: unverified, blocked, or opted-out)
                </span>
              )}
            </div>
          </div>

          {/* Sender Config (Own Domain Enforced) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">From Name</label>
              <input
                type="text"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                From Domain Email *
              </label>
              <input
                type="email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                placeholder="support@xrvnetwork.com"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Reply-To</label>
              <input
                type="email"
                value={replyTo}
                onChange={(e) => setReplyTo(e.target.value)}
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          {/* Subject & Personalization Fallback */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-3">
              <label className="block text-slate-400 font-semibold mb-1">Subject *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Write a clear, engaging subject..."
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                {"{{first_name}} Fallback"}
              </label>
              <input
                type="text"
                value={fallbackFirstName}
                onChange={(e) => setFallbackFirstName(e.target.value)}
                placeholder="there"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          {/* Simple Rich Text Toolbar + Body Editor */}
          <div className="space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-slate-400 font-semibold">Message Body *</label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => insertFormatting("<b>Important Update</b>")}
                  className="min-h-[36px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200 flex items-center gap-1"
                >
                  <Bold className="w-3.5 h-3.5" /> Bold
                </button>
                <button
                  type="button"
                  onClick={handleInsertLink}
                  className="min-h-[36px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200 flex items-center gap-1"
                >
                  <LinkIcon className="w-3.5 h-3.5" /> Link
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("{{first_name}}")}
                  className="min-h-[36px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-brand-sky font-mono"
                >
                  + {"{{first_name}}"}
                </button>
              </div>
            </div>

            <textarea
              rows={7}
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 font-mono leading-relaxed focus:outline-none focus:border-brand-blue"
            />
          </div>

          {/* CTA Button Config */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">CTA Button Label</label>
              <input
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                placeholder="Open XRV Network App"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">CTA Button URL</label>
              <input
                type="url"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="https://xrvnetwork.com/funds/trade"
                className="w-full min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-brand-blue"
              />
            </div>
          </div>

          {/* Optional Schedule Date + Action Buttons */}
          <div className="pt-3 border-t border-slate-800 space-y-3">
            <div className="text-xs">
              <label className="block text-slate-400 font-semibold mb-1">
                Schedule for Later (Leave blank to send immediately)
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full sm:w-64 min-h-[44px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                disabled={testing}
                onClick={handleSendTest}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white flex items-center justify-center gap-2 transition"
              >
                {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4 text-brand-sky" />}
                Send test email to me ({adminEmail || "Admin"})
              </button>

              <button
                type="button"
                disabled={sending || eligibleUsers.length === 0}
                onClick={() => setShowConfirmModal(true)}
                className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-600 text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-brand-blue/25 disabled:opacity-50 transition"
              >
                {scheduledAt ? <Clock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                {scheduledAt
                  ? `Schedule for ${eligibleUsers.length} Users`
                  : `Send Now (${eligibleUsers.length} Users)`}
              </button>
            </div>
          </div>
        </div>

        {/* LIVE PREVIEW PANEL (Mobile vs Desktop) */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-brand-sky" /> Live Client Preview
            </h2>
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                  previewDevice === "mobile"
                    ? "bg-brand-blue text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                  previewDevice === "desktop"
                    ? "bg-brand-blue text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" /> Desktop
              </button>
            </div>
          </div>

          <div className="flex justify-center bg-[#04070f] p-3 rounded-2xl border border-slate-800">
            <div
              className={`w-full transition-all duration-200 bg-[#0b1120] border border-slate-800 rounded-2xl overflow-hidden shadow-xl ${
                previewDevice === "mobile" ? "max-w-[340px]" : "max-w-full"
              }`}
            >
              {/* Simulated Email Header */}
              <div className="p-4 border-b border-slate-800 bg-[#0f172a] space-y-1 text-xs">
                <div className="text-slate-400">
                  From: <strong className="text-white">{fromName}</strong> &lt;{fromEmail}&gt;
                </div>
                <div className="font-bold text-white text-sm">{previewSubject}</div>
              </div>

              {/* Brand Banner */}
              <div className="p-5 bg-gradient-to-br from-[#0b1120] to-[#131d38] border-b border-slate-800">
                <div className="font-black text-base tracking-wider text-white">
                  XRV <span className="text-brand-sky">NETWORK</span>
                </div>
                <div className="text-[10px] uppercase tracking-widest text-slate-400 mt-0.5">
                  {fromName}
                </div>
              </div>

              {/* Rendered Message Body */}
              <div className="p-5 space-y-4 text-xs text-slate-200 leading-relaxed">
                <div
                  className="prose prose-invert prose-xs max-w-none space-y-2 [&_ul]:list-disc [&_ul]:ps-5"
                  dangerouslySetInnerHTML={{ __html: previewBody }}
                />

                {ctaText && ctaUrl && (
                  <div className="pt-2 text-center">
                    <span className="inline-block px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-bold text-xs">
                      {ctaText}
                    </span>
                  </div>
                )}
              </div>

              {/* Mandatory Safety Footer */}
              <div className="p-4 bg-[#060913] border-t border-slate-800 text-[11px] text-slate-500 space-y-1.5">
                <p className="text-slate-400 font-semibold">
                  Digital asset prices can change. No profit is promised.
                </p>
                <p>
                  You received this message because you opted into XRV Network updates.{" "}
                  <span className="text-brand-sky underline">Unsubscribe</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SENT EMAILS HISTORY LIST */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Sent & Scheduled Email Campaigns</h2>
          <span className="text-xs text-slate-400">{campaigns.length} Campaigns</span>
        </div>

        {/* Mobile Card History View */}
        <div className="md:hidden divide-y divide-slate-800/60">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">Loading campaigns...</div>
          ) : campaigns.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No email campaigns created yet.
            </div>
          ) : (
            campaigns.map((c) => (
              <div key={c.id} className="p-4 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">{c.subject}</div>
                    <div className="text-[11px] text-slate-400">
                      {new Date(c.createdAt).toLocaleString()} &bull; {c.targetType}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      c.status === "SENT"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : c.status === "PENDING_APPROVAL"
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-blue-500/20 text-blue-300"
                    }`}
                  >
                    {c.status}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-center">
                  <div>
                    <span className="text-[9px] text-slate-500 block">Target</span>
                    <strong className="text-white">{c.recipientCount}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block">Sent</span>
                    <strong className="text-emerald-400">{c.sentCount}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block">Skip</span>
                    <strong className="text-amber-400">{c.skippedCount}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block">Open</span>
                    <strong className="text-sky-400">{c.openedCount}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block">Click</span>
                    <strong className="text-purple-400">{c.clickedCount}</strong>
                  </div>
                </div>

                {c.status === "PENDING_APPROVAL" && c.createdByAdminId !== adminId && (
                  <button
                    type="button"
                    onClick={() => handleApproveCampaign(c.id)}
                    className="w-full min-h-[44px] py-2 rounded-xl bg-amber-500 text-black font-bold text-xs"
                  >
                    Approve & Dispatch (&gt;500 Maker-Checker)
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Subject & Sender</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-center">Recipients</th>
                <th className="py-3 px-4 text-center">Sent</th>
                <th className="py-3 px-4 text-center">Skipped / Failed</th>
                <th className="py-3 px-4 text-center">Opened / Clicked</th>
                <th className="py-3 px-4 text-right">Status & Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading sent email history...
                  </td>
                </tr>
              ) : campaigns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No promotional email campaigns sent yet.
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{c.subject}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {c.fromName} &lt;{c.fromEmail}&gt; &bull; {c.targetType}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(c.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-white">
                      {c.recipientCount}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-emerald-400">
                      {c.sentCount}
                    </td>
                    <td className="py-3 px-4 text-center font-mono">
                      <span className="text-amber-400">{c.skippedCount}</span> /{" "}
                      <span className="text-rose-400">{c.failedCount}</span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono">
                      <span className="text-sky-400">{c.openedCount}</span> /{" "}
                      <span className="text-purple-400">{c.clickedCount}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === "SENT"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : c.status === "PENDING_APPROVAL"
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-blue-500/20 text-blue-300"
                          }`}
                        >
                          {c.status}
                        </span>
                        {c.status === "PENDING_APPROVAL" && (
                          <button
                            type="button"
                            onClick={() => handleApproveCampaign(c.id)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px]"
                          >
                            2nd Admin Approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CONFIRMATION MODAL (Bottom Sheet on Mobile, Dialog on Desktop) */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 shadow-2xl">
            <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto sm:hidden" />
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-brand-blue" />
              Confirm Email Dispatch
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              This campaign (<strong className="text-white">&ldquo;{subject}&rdquo;</strong>) will be queued for{" "}
              <strong className="text-emerald-400">{eligibleUsers.length} eligible users</strong>.{" "}
              {skippedUsers.length > 0 &&
                `${skippedUsers.length} unverified, blocked, or opted-out users will be skipped automatically.`}
            </p>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div>Sender: {fromName} &lt;{fromEmail}&gt;</div>
              <div>Mode: {providerMode.toUpperCase()} queue (deduplicated batch dispatch)</div>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={handleCommitCampaign}
                className="min-h-[44px] flex-1 px-4 py-2 rounded-xl bg-brand-blue hover:bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm & Dispatch"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CrmEmailsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400 text-xs">Loading Email Studio...</div>}>
      <CrmEmailsContent />
    </Suspense>
  );
}
