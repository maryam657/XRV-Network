"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  XCircle,
  Trash2,
  ExternalLink,
  Star,
  Search,
  Filter,
  Loader2,
  AlertTriangle,
  FileText,
  MapPin,
  Eye,
} from "lucide-react";

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  // Reject / Reason Modal
  const [selectedProp, setSelectedProp] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/properties?status=${statusFilter}`);
      const data = await res.json();
      if (data.properties) setProperties(data.properties);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [statusFilter]);

  const handleStatusChange = async (id: string, status: string, reason = "Approved by listing moderator") => {
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reason }),
      });
      if (res.ok) fetchProperties();
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleFeatured = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !current, reason: "Featured listing toggle" }),
      });
      if (res.ok) fetchProperties();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently purge this property listing?")) return;
    try {
      const res = await fetch(`/api/admin/properties/${id}`, { method: "DELETE" });
      if (res.ok) fetchProperties();
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectReason.trim()) return;
    setSubmitting(true);
    await handleStatusChange(selectedProp.id, "REJECTED", rejectReason);
    setSubmitting(false);
    setSelectedProp(null);
    setRejectReason("");
  };

  const filtered = properties.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.locationCity.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-400" />
            Property Listings Moderation
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Verification Queue, Image Inspections, and Featured Promotions
          </p>
        </div>

        <Link
          href="/admin/properties/deals"
          className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <FileText className="w-4 h-4" />
          Escrow Deals Desk →
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[#12161C] border border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, city, category..."
            className="w-full bg-[#080B0E] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-1">
          {["ALL", "PENDING_REVIEW", "APPROVED", "REJECTED", "SOLD"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                  : "bg-[#080B0E] border border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Properties Moderation Grid */}
      {loading ? (
        <div className="p-16 flex justify-center items-center text-white/40">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400 mr-2" />
          <span className="text-xs font-mono">Loading listing queue...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-16 rounded-3xl bg-[#12161C] border border-white/5 text-center text-white/40">
          <p className="text-sm">No properties found matching current criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prop) => {
            let images = [];
            try {
              images = JSON.parse(prop.images || "[]");
            } catch {
              images = [];
            }
            const coverImage = images[0] || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800";

            return (
              <div
                key={prop.id}
                className="rounded-3xl bg-[#12161C] border border-white/5 overflow-hidden flex flex-col justify-between hover:border-blue-500/30 transition-all shadow-xl group"
              >
                <div>
                  {/* Image Cover */}
                  <div className="relative h-44 w-full bg-[#080B0E] overflow-hidden">
                    <img
                      src={coverImage}
                      alt={prop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full backdrop-blur-md ${
                          prop.status === "APPROVED"
                            ? "bg-emerald-500/80 text-white"
                            : prop.status === "PENDING_REVIEW"
                            ? "bg-amber-500/80 text-black font-extrabold animate-pulse"
                            : "bg-red-500/80 text-white"
                        }`}
                      >
                        {prop.status}
                      </span>
                      {prop.isFeatured && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-amber-400 text-black flex items-center gap-1 shadow">
                          <Star className="w-3 h-3 fill-black" /> Featured
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur text-xs font-mono font-bold text-emerald-400">
                      ${prop.priceDisplay?.toLocaleString()} USDT
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-white text-sm line-clamp-1">{prop.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-white/50">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-blue-400" />
                        {prop.locationCity}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-[11px]">{prop.category}</span>
                      <span>•</span>
                      <span>{prop.size}</span>
                    </div>
                    <p className="text-xs text-white/40 line-clamp-2 leading-relaxed">
                      {prop.description}
                    </p>
                  </div>
                </div>

                {/* Moderation Controls Footer */}
                <div className="p-4 border-t border-white/5 bg-[#0E1217] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleFeatured(prop.id, prop.isFeatured)}
                      className={`p-2 rounded-xl border transition-colors ${
                        prop.isFeatured
                          ? "bg-amber-400/20 border-amber-400/40 text-amber-400"
                          : "bg-white/5 border-white/5 text-white/40 hover:text-white"
                      }`}
                      title="Toggle Featured"
                    >
                      <Star className={`w-3.5 h-3.5 ${prop.isFeatured ? "fill-amber-400" : ""}`} />
                    </button>

                    <Link
                      href={`/real-estate/${prop.id}`}
                      target="_blank"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                      title="View Public Marketplace Page"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      onClick={() => handleDelete(prop.id)}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      title="Purge Listing"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Approve / Reject Actions */}
                  <div className="flex items-center gap-2">
                    {prop.status !== "APPROVED" && (
                      <button
                        onClick={() => handleStatusChange(prop.id, "APPROVED")}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-1 shadow-md shadow-emerald-500/20 transition-all"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                    )}
                    {prop.status !== "REJECTED" && (
                      <button
                        onClick={() => {
                          setSelectedProp(prop);
                          setRejectReason("");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* REJECT MODAL */}
      {selectedProp && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Reject Property Listing
            </h3>
            <p className="text-xs text-white/50">
              Provide justification reason to be recorded in the audit log for "{selectedProp.title}".
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Missing ownership deed verification documents..."
              className="w-full bg-[#080B0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setSelectedProp(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white/60 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={submitting || !rejectReason.trim()}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold disabled:opacity-50"
              >
                {submitting ? "Rejecting..." : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
