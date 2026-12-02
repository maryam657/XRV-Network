"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Ban,
  ShieldAlert,
  CheckCircle,
  XCircle,
  Clock,
  User,
  ExternalLink,
  Search,
  Filter,
  AlertTriangle,
  FileText,
} from "lucide-react";

export default function CrmAppealsPage() {
  const [appeals, setAppeals] = useState<any[]>([]);
  const [restrictions, setRestrictions] = useState<any[]>([]);
  const [blockedEntities, setBlockedEntities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"appeals" | "restrictions" | "blacklist">("appeals");

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appealsRes, restrictionsRes] = await Promise.all([
        fetch(`/api/admin/crm/appeals?status=${statusFilter}`),
        fetch("/api/admin/crm/restrictions"),
      ]);

      if (appealsRes.ok) {
        const json = await appealsRes.json();
        setAppeals(json.appeals || []);
      }
      if (restrictionsRes.ok) {
        const json = await restrictionsRes.json();
        setRestrictions(json.restrictions || []);
        setBlockedEntities(json.blockedEntities || []);
      }
    } catch (err) {
      console.error("Failed to load appeals data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveAppeal = async (appealId: string, decision: "APPROVE_LIFT" | "REJECT") => {
    const reviewNote = prompt(
      decision === "APPROVE_LIFT"
        ? "Enter reason for approving appeal & lifting restriction:"
        : "Enter reason for rejecting appeal:"
    );
    if (!reviewNote) return;

    try {
      const res = await fetch("/api/admin/crm/appeals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appealId, decision, reviewNote }),
      });
      if (res.ok) {
        fetchData();
      } else {
        const json = await res.json();
        alert(json.error || "Failed to resolve appeal");
      }
    } catch (err) {
      console.error("Resolve appeal error:", err);
    }
  };

  const handleLiftRestriction = async (restrictionId: string) => {
    const liftReason = prompt("Enter mandatory reason for lifting this restriction:");
    if (!liftReason) return;

    try {
      const res = await fetch("/api/admin/crm/restrictions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restrictionId, liftReason }),
      });
      if (res.ok) {
        fetchData();
      } else {
        const json = await res.json();
        alert(json.error || "Failed to lift restriction");
      }
    } catch (err) {
      console.error("Lift error:", err);
    }
  };

  const activeRestrictions = restrictions.filter((r) => r.isActive);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Ban className="w-6 h-6 text-rose-500" />
            Enforcement & Appeals Center
          </h1>
          <p className="text-sm text-slate-400">
            Review user appeals challenging account restrictions, manage active enforcement penalties, and inspect blacklisted entities.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800 flex items-center gap-2">
        <button
          onClick={() => setActiveTab("appeals")}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition flex items-center gap-2 ${
            activeTab === "appeals"
              ? "bg-slate-800 text-brand-blue border-b-2 border-brand-blue"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <FileText className="w-4 h-4" />
          Appeals Queue ({appeals.filter((a) => a.status === "PENDING").length} Pending)
        </button>

        <button
          onClick={() => setActiveTab("restrictions")}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition flex items-center gap-2 ${
            activeTab === "restrictions"
              ? "bg-slate-800 text-brand-blue border-b-2 border-brand-blue"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Ban className="w-4 h-4" />
          Active Restrictions ({activeRestrictions.length})
        </button>

        <button
          onClick={() => setActiveTab("blacklist")}
          className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition flex items-center gap-2 ${
            activeTab === "blacklist"
              ? "bg-slate-800 text-brand-blue border-b-2 border-brand-blue"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Blacklisted Entities ({blockedEntities.length})
        </button>
      </div>

      {/* 1. APPEALS TAB */}
      {activeTab === "appeals" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
            >
              <option value="ALL">All Appeals</option>
              <option value="PENDING">Pending Review</option>
              <option value="APPROVED_LIFTED">Approved & Lifted</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Subject & Explanation</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Submitted Date</th>
                    <th className="py-3 px-4 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        Loading appeals...
                      </td>
                    </tr>
                  ) : appeals.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No appeals found in this status.
                      </td>
                    </tr>
                  ) : (
                    appeals.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4">
                          <Link
                            href={`/admin/crm/users/${a.userId}`}
                            className="font-medium text-white hover:text-brand-blue flex items-center gap-1.5"
                          >
                            <User className="w-3.5 h-3.5" />
                            {a.userName}
                          </Link>
                          <div className="text-[11px] text-slate-400">{a.userEmail}</div>
                        </td>
                        <td className="py-3 px-4 max-w-md">
                          <div className="font-semibold text-slate-200">{a.subject}</div>
                          <p className="text-slate-400 text-[11px] mt-0.5 line-clamp-2">
                            {a.explanation}
                          </p>
                          {a.reviewNote && (
                            <div className="text-[11px] text-brand-blue mt-1 bg-slate-950 p-1.5 rounded border border-slate-800">
                              Reviewer Note: {a.reviewNote}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              a.status === "PENDING"
                                ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                : a.status === "APPROVED_LIFTED"
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                            }`}
                          >
                            {a.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-400">
                          {new Date(a.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {a.status === "PENDING" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleResolveAppeal(a.id, "APPROVE_LIFT")}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-semibold transition"
                              >
                                Approve & Lift
                              </button>
                              <button
                                onClick={() => handleResolveAppeal(a.id, "REJECT")}
                                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[11px] font-semibold transition"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500">Resolved</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. RESTRICTIONS TAB */}
      {activeTab === "restrictions" && (
        <div className="space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Target User</th>
                    <th className="py-3 px-4">Restriction Type</th>
                    <th className="py-3 px-4">Reason & Notice</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {restrictions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No active or past restrictions on record.
                      </td>
                    </tr>
                  ) : (
                    restrictions.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4">
                          <Link
                            href={`/admin/crm/users/${r.userId}`}
                            className="font-medium text-brand-blue hover:underline"
                          >
                            User Profile &rarr;
                          </Link>
                          <div className="text-[10px] font-mono text-slate-500">
                            {r.userId.slice(0, 10)}...
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-white">{r.type}</span>
                        </td>
                        <td className="py-3 px-4 max-w-sm">
                          <div className="text-slate-200">{r.reason}</div>
                          {r.userNotice && (
                            <div className="text-[11px] text-slate-400 italic">
                              "{r.userNotice}"
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {r.expiresAt ? new Date(r.expiresAt).toLocaleDateString() : "Indefinite"}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              r.isActive ? "bg-rose-500/20 text-rose-400" : "bg-slate-800 text-slate-500"
                            }`}
                          >
                            {r.isActive ? "ACTIVE" : "LIFTED"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {r.isActive && (
                            <button
                              onClick={() => handleLiftRestriction(r.id)}
                              className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 rounded text-[11px] font-semibold transition"
                            >
                              Lift
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. BLACKLIST TAB */}
      {activeTab === "blacklist" && (
        <div className="space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Entity Type</th>
                    <th className="py-3 px-4">Blocked Value</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Blocked Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {blockedEntities.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">
                        No blacklisted hardware fingerprints or IP addresses.
                      </td>
                    </tr>
                  ) : (
                    blockedEntities.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4">
                          <span className="font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30">
                            {b.entityType}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-200">{b.entityValue}</td>
                        <td className="py-3 px-4 text-slate-300">{b.reason}</td>
                        <td className="py-3 px-4 text-slate-400">
                          {new Date(b.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
