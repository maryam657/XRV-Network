"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Eye,
  Loader2,
  User,
  Calendar,
  Globe,
  FileText,
  Camera,
} from "lucide-react";

export default function AdminKycPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("PENDING");

  // Document Viewer Modal State
  const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);
  const [activeDocType, setActiveDocType] = useState<"DOC" | "SELFIE">("DOC");
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  // Decision Modal
  const [decision, setDecision] = useState<"APPROVE" | "REJECT" | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/kyc?status=${statusFilter}`);
      const data = await res.json();
      if (data.submissions) setSubmissions(data.submissions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [statusFilter]);

  const handleOpenViewer = (applicant: any) => {
    setSelectedApplicant(applicant);
    setActiveDocType("DOC");
    setZoom(1);
    setRotation(0);
    setDecision(null);
    setReason("");
    setMsg({ text: "", ok: true });

    // Trigger access logging API
    fetch(`/api/admin/kyc/${applicant.id}/document?type=ID_DOCUMENT`);
  };

  const handleSwitchDoc = (type: "DOC" | "SELFIE") => {
    setActiveDocType(type);
    setZoom(1);
    setRotation(0);
    if (selectedApplicant) {
      fetch(`/api/admin/kyc/${selectedApplicant.id}/document?type=${type === "DOC" ? "ID_DOCUMENT" : "SELFIE"}`);
    }
  };

  const handleSubmitDecision = async () => {
    if (!reason.trim()) {
      setMsg({ text: "Please enter a mandatory justification reason.", ok: false });
      return;
    }

    setSubmitting(true);
    setMsg({ text: "", ok: true });

    try {
      const res = await fetch(`/api/admin/kyc/${selectedApplicant.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: decision === "APPROVE" ? "APPROVED" : "REJECTED",
          reason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Decision failed");

      setMsg({
        text: `Applicant marked as ${decision === "APPROVE" ? "APPROVED" : "REJECTED"} successfully.`,
        ok: true,
      });

      setTimeout(() => {
        setSelectedApplicant(null);
        setDecision(null);
        fetchSubmissions();
      }, 1500);
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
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
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            KYC Identity Verification Queue
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Secure Document Inspection with Access Logging & AML Compliance
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2">
          {["PENDING", "APPROVED", "REJECTED", "ALL"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                statusFilter === st
                  ? "bg-amber-400 text-black shadow-lg shadow-amber-400/20"
                  : "bg-[#141920] border border-white/5 text-white/60 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Submissions List */}
      {loading ? (
        <div className="p-16 flex justify-center items-center text-white/40">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400 mr-2" />
          <span className="text-xs font-mono">Loading verification queue...</span>
        </div>
      ) : submissions.length === 0 ? (
        <div className="p-16 rounded-3xl bg-[#12161C] border border-white/5 text-center text-white/40 space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <p className="text-sm font-semibold text-white">Verification Queue Clear</p>
          <p className="text-xs">No KYC submissions found matching status '{statusFilter}'.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="p-5 rounded-3xl bg-[#12161C] border border-white/5 space-y-4 hover:border-amber-400/30 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      sub.kycStatus === "APPROVED"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : sub.kycStatus === "PENDING"
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                        : "bg-red-500/20 text-red-400 border border-red-500/30"
                    }`}
                  >
                    {sub.kycStatus}
                  </span>
                  <span className="text-[10px] font-mono text-white/40">
                    {new Date(sub.updatedAt).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-white text-sm">{sub.fullName}</h3>
                  <p className="text-xs text-white/40 font-mono truncate">{sub.email}</p>
                </div>

                <div className="flex items-center gap-4 text-xs text-white/60">
                  <span className="flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-white/40" />
                    {sub.country || "Global"}
                  </span>
                  <span>{sub.phone || "No phone"}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleOpenViewer(sub)}
                className="w-full py-2.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-amber-400 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Inspect Documents & Review
              </button>
            </div>
          ))}
        </div>
      )}

      {/* DOCUMENT INSPECTOR MODAL */}
      {selectedApplicant && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="w-full max-w-4xl bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden space-y-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                  KYC Verification Dossier: {selectedApplicant.fullName}
                </h3>
                <p className="text-xs text-white/40 font-mono">
                  {selectedApplicant.email} • {selectedApplicant.country}
                </p>
              </div>
              <button
                onClick={() => setSelectedApplicant(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            {/* Document Controls and Tab Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#080B0E] p-2.5 rounded-2xl border border-white/5">
              <div className="flex gap-2">
                <button
                  onClick={() => handleSwitchDoc("DOC")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    activeDocType === "DOC"
                      ? "bg-amber-400 text-black font-bold"
                      : "bg-white/5 text-white/60 hover:text-white"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  National ID / Passport
                </button>
                <button
                  onClick={() => handleSwitchDoc("SELFIE")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    activeDocType === "SELFIE"
                      ? "bg-amber-400 text-black font-bold"
                      : "bg-white/5 text-white/60 hover:text-white"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  Live Liveness Selfie
                </button>
              </div>

              {/* Zoom & Rotation Controls */}
              <div className="flex items-center gap-1.5 text-xs text-white/60">
                <button
                  onClick={() => setZoom((z) => Math.min(z + 0.25, 3))}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="font-mono text-[11px] px-1">{Math.round(zoom * 100)}%</span>
                <button
                  onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white ml-2"
                  title="Rotate 90deg"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Document Viewer Frame */}
            <div className="flex-1 min-h-[300px] max-h-[450px] bg-[#080B0E] rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center relative p-4">
              {activeDocType === "DOC" ? (
                selectedApplicant.kycDocumentUrl ? (
                  <img
                    src={selectedApplicant.kycDocumentUrl}
                    alt="KYC ID Document"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      transition: "transform 0.2s ease",
                    }}
                    className="max-h-[380px] max-w-full object-contain rounded-lg shadow-xl"
                  />
                ) : (
                  <p className="text-xs text-white/30 font-mono">No ID document uploaded.</p>
                )
              ) : selectedApplicant.kycSelfieUrl ? (
                <img
                  src={selectedApplicant.kycSelfieUrl}
                  alt="KYC Selfie"
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transition: "transform 0.2s ease",
                  }}
                  className="max-h-[380px] max-w-full object-contain rounded-lg shadow-xl"
                />
              ) : (
                <p className="text-xs text-white/30 font-mono">No live selfie uploaded.</p>
              )}
            </div>

            {/* Decision Actions Bar */}
            <div className="pt-2 border-t border-white/10 space-y-3">
              {!decision ? (
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setDecision("REJECT");
                      setReason("");
                      setMsg({ text: "", ok: true });
                    }}
                    className="px-5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject Verification
                  </button>
                  <button
                    onClick={() => {
                      setDecision("APPROVE");
                      setReason("All identity documents and selfie match biometric standards.");
                      setMsg({ text: "", ok: true });
                    }}
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve KYC
                  </button>
                </div>
              ) : (
                <div className="space-y-3 bg-[#080B0E] p-4 rounded-2xl border border-white/5 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      Confirm {decision === "APPROVE" ? "Approval" : "Rejection"}
                    </span>
                    <button
                      onClick={() => setDecision(null)}
                      className="text-xs text-white/40 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-white/60">
                      Administrative Decision Justification <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g. Document verified against official database..."
                      className="w-full bg-[#12161C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {msg.text && (
                    <div
                      className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                        msg.ok
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                      {msg.text}
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      onClick={handleSubmitDecision}
                      disabled={submitting || !reason.trim()}
                      className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 disabled:opacity-50 ${
                        decision === "APPROVE"
                          ? "bg-emerald-500 text-black"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                      Confirm & Commit Decision
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
