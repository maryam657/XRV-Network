"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Tags,
  Plus,
  Layers,
  Filter,
  Download,
  Users,
  CheckCircle,
  X,
  Sparkles,
  Mail,
} from "lucide-react";

export default function CrmSegmentsPage() {
  const [tags, setTags] = useState<any[]>([]);
  const [segments, setSegments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Tag Form State
  const [showTagModal, setShowTagModal] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("blue");
  const [newTagDescription, setNewTagDescription] = useState("");

  // New Segment Form State
  const [showSegmentModal, setShowSegmentModal] = useState(false);
  const [newSegmentName, setNewSegmentName] = useState("");
  const [newSegmentDescription, setNewSegmentDescription] = useState("");
  const [minVolume, setMinVolume] = useState("");
  const [kycRequirement, setKycRequirement] = useState("ALL");
  const [inactiveDays, setInactiveDays] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/crm/segments");
      if (res.ok) {
        const json = await res.json();
        setTags(json.tags || []);
        setSegments(json.segments || []);
      }
    } catch (err) {
      console.error("Failed to load segments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    try {
      const res = await fetch("/api/admin/crm/segments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_TAG",
          name: newTagName,
          color: newTagColor,
          description: newTagDescription,
        }),
      });
      if (res.ok) {
        setShowTagModal(false);
        setNewTagName("");
        setNewTagDescription("");
        fetchData();
      }
    } catch (err) {
      console.error("Create tag error:", err);
    }
  };

  const handleCreateSegment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSegmentName.trim()) return;

    try {
      const criteria: any = {};
      if (minVolume) criteria.minVolume = Number(minVolume);
      if (kycRequirement !== "ALL") criteria.kycStatus = kycRequirement;
      if (inactiveDays) criteria.inactiveDays = Number(inactiveDays);

      const res = await fetch("/api/admin/crm/segments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_SEGMENT",
          name: newSegmentName,
          description: newSegmentDescription,
          filterCriteria: JSON.stringify(criteria),
        }),
      });
      if (res.ok) {
        setShowSegmentModal(false);
        setNewSegmentName("");
        setNewSegmentDescription("");
        setMinVolume("");
        setInactiveDays("");
        fetchData();
      }
    } catch (err) {
      console.error("Create segment error:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Tags className="w-6 h-6 text-brand-blue" />
            Audience Segments & Customer Tags
          </h1>
          <p className="text-sm text-slate-400">
            Define dynamic customer cohorts, custom behavioral tags, and trigger bulk operations.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowTagModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" /> Create Tag
          </button>
          <button
            onClick={() => setShowSegmentModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-blue hover:bg-blue-600 text-white rounded-lg text-xs font-semibold transition shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> New Saved Segment
          </button>
        </div>
      </div>

      {/* Grid: Tags (1/3) & Saved Segments (2/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Tags */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Tags className="w-4 h-4 text-brand-blue" />
              Active System Tags
            </h3>
            <span className="text-xs text-slate-400">{tags.length} Tags</span>
          </div>

          <div className="space-y-2.5">
            {tags.map((t) => (
              <div
                key={t.id}
                className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                      t.color === "purple"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                        : t.color === "red"
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                        : t.color === "emerald"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : t.color === "yellow"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        : "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                    }`}
                  >
                    {t.name}
                  </span>
                  {t.description && (
                    <p className="text-slate-400 text-[11px] mt-1.5 leading-relaxed">
                      {t.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Dynamic Segments */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Dynamic Customer Segments
              </h3>
              <p className="text-xs text-slate-400">
                Rule-based automated groupings based on trading volume, KYC compliance, and activity.
              </p>
            </div>
            <span className="text-xs text-slate-400">{segments.length} Segments</span>
          </div>

          <div className="space-y-3">
            {segments.map((s) => {
              let parsedCriteria = {};
              try {
                parsedCriteria = JSON.parse(s.filterCriteria || "{}");
              } catch {
                // ignore
              }

              return (
                <div
                  key={s.id}
                  className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-white text-sm">{s.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{s.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/crm/emails?segmentId=${s.id}`}
                        className="min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 bg-brand-blue hover:bg-blue-600 text-white rounded-lg text-xs font-semibold transition"
                      >
                        <Mail className="w-3.5 h-3.5" /> Send Email to Segment
                      </Link>
                      <a
                        href="/api/admin/crm/export?type=traders"
                        className="min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700 transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Segment CSV
                      </a>
                    </div>
                  </div>

                  {/* Filter criteria badges */}
                  <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-800/80 text-[11px]">
                    <span className="text-slate-500">Criteria Rules:</span>
                    {Object.entries(parsedCriteria).map(([k, v]: [string, any]) => (
                      <span
                        key={k}
                        className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono"
                      >
                        {k}: {String(v)}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CREATE TAG MODAL */}
      {showTagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Create New CRM Tag</h3>
              <button
                onClick={() => setShowTagModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTag} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tag Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Trader, Suspicious IP..."
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Color Theme</label>
                <select
                  value={newTagColor}
                  onChange={(e) => setNewTagColor(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
                >
                  <option value="blue">Blue</option>
                  <option value="purple">Purple</option>
                  <option value="red">Red (Warning)</option>
                  <option value="emerald">Emerald (Verified)</option>
                  <option value="yellow">Yellow</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  placeholder="Explain the criteria or purpose of this tag..."
                  value={newTagDescription}
                  onChange={(e) => setNewTagDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue resize-none h-16"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowTagModal(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-brand-blue hover:bg-blue-600 text-white rounded-lg font-semibold"
                >
                  Save Tag
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE SEGMENT MODAL */}
      {showSegmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Create Saved Customer Segment</h3>
              <button
                onClick={() => setShowSegmentModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSegment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Segment Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Whales > 10,000 USDT"
                  value={newSegmentName}
                  onChange={(e) => setNewSegmentName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Segment purpose..."
                  value={newSegmentDescription}
                  onChange={(e) => setNewSegmentDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Min Volume (USDT)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={minVolume}
                    onChange={(e) => setMinVolume(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">KYC Status</label>
                  <select
                    value={kycRequirement}
                    onChange={(e) => setKycRequirement(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
                  >
                    <option value="ALL">Any Status</option>
                    <option value="APPROVED">Approved Only</option>
                    <option value="NOT_SUBMITTED">Not Submitted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Inactive Days (Optional)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 60"
                  value={inactiveDays}
                  onChange={(e) => setInactiveDays(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-blue"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSegmentModal(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-brand-blue hover:bg-blue-600 text-white rounded-lg font-semibold"
                >
                  Create Segment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
