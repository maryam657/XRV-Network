"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Download,
  Filter,
  Search,
  Loader2,
  Calendar,
  Eye,
  ShieldCheck,
  CheckCircle2,
  FileCode,
} from "lucide-react";
import { getRoleBadgeColor } from "@/lib/rbac";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resourceFilter, setResourceFilter] = useState("ALL");
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (resourceFilter !== "ALL") params.set("resource", resourceFilter);

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`);
      const data = await res.json();
      if (data.logs) setLogs(data.logs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [resourceFilter]);

  const handleExportCsv = () => {
    window.open(`/api/admin/audit-logs?export=csv`, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-400" />
            Append-Only Administrative Audit Trail
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Immutable Security Logs with Before/After JSON State Diffs & IP Tracking
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export Audit CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#12161C] border border-white/5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/50">Target Resource:</span>
          <select
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            className="bg-[#080B0E] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
          >
            <option value="ALL">All Resources</option>
            <option value="USER">USER</option>
            <option value="USER_KYC">USER_KYC</option>
            <option value="WITHDRAWAL">WITHDRAWAL</option>
            <option value="LEDGER_ADJUSTMENT">LEDGER_ADJUSTMENT</option>
            <option value="PROPERTY">PROPERTY</option>
            <option value="DEAL">DEAL</option>
            <option value="SYSTEM_KILL_SWITCH">SYSTEM_KILL_SWITCH</option>
            <option value="ADMIN_SESSION">ADMIN_SESSION</option>
          </select>
        </div>

        <div className="text-xs text-white/40 font-mono">
          Showing {logs.length} immutable log entr{logs.length === 1 ? "y" : "ies"}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-[#12161C] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-16 flex justify-center items-center text-white/40">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
            <span className="text-xs font-mono">Retrieving immutable audit records...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-16 text-center text-white/40">
            <p className="text-sm">No audit logs found matching criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1217] border-b border-white/10 text-white/40 uppercase font-mono text-[10px] tracking-wider">
                <tr>
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-4">Admin Operator</th>
                  <th className="py-4 px-4">Action</th>
                  <th className="py-4 px-4">Target Resource</th>
                  <th className="py-4 px-4">IP Address</th>
                  <th className="py-4 px-4">Audit Justification</th>
                  <th className="py-4 px-6 text-right">State Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Timestamp */}
                    <td className="py-4 px-6 font-mono text-white/60 text-[11px]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>

                    {/* Admin Operator */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-white text-xs">{log.admin?.fullName}</p>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border ${getRoleBadgeColor(
                          log.admin?.role || ""
                        )}`}
                      >
                        {log.admin?.role?.replace("_", " ")}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-4 px-4 font-mono font-bold text-purple-300 text-xs">
                      {log.action}
                    </td>

                    {/* Target Resource */}
                    <td className="py-4 px-4 font-mono text-white/70 text-xs">
                      {log.targetResource}
                      <p className="text-[10px] text-white/30 truncate max-w-[120px]">
                        ID: {log.targetId}
                      </p>
                    </td>

                    {/* IP Address */}
                    <td className="py-4 px-4 font-mono text-white/50 text-xs">
                      {log.ipAddress}
                    </td>

                    {/* Audit Justification */}
                    <td className="py-4 px-4 text-white/70 max-w-[220px] truncate text-xs">
                      {log.reason}
                    </td>

                    {/* State Diff Inspector */}
                    <td className="py-4 px-6 text-right">
                      {(log.beforeState || log.afterState) && (
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-purple-300 text-xs font-mono flex items-center gap-1 ml-auto transition-colors"
                        >
                          <FileCode className="w-3.5 h-3.5" />
                          View Diff
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* BEFORE / AFTER STATE DIFF MODAL */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#12161C] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileCode className="w-5 h-5 text-purple-400" />
                Audit State Diff Inspector: {selectedLog.action}
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-white/40 hover:text-white text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="text-xs text-white/60 space-y-1 font-mono">
              <p>Operator: {selectedLog.admin?.fullName} ({selectedLog.admin?.email})</p>
              <p>Timestamp: {new Date(selectedLog.createdAt).toISOString()}</p>
              <p>Justification: "{selectedLog.reason}"</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#080B0E] border border-white/5 space-y-1">
                <p className="text-[11px] font-mono font-bold text-red-400 uppercase">Before State</p>
                <pre className="text-[11px] text-white/70 overflow-x-auto p-2 bg-black/40 rounded-xl font-mono max-h-48">
                  {selectedLog.beforeState ? JSON.stringify(JSON.parse(selectedLog.beforeState), null, 2) : "null"}
                </pre>
              </div>

              <div className="p-4 rounded-2xl bg-[#080B0E] border border-white/5 space-y-1">
                <p className="text-[11px] font-mono font-bold text-emerald-400 uppercase">After State</p>
                <pre className="text-[11px] text-white/70 overflow-x-auto p-2 bg-black/40 rounded-xl font-mono max-h-48">
                  {selectedLog.afterState ? JSON.stringify(JSON.parse(selectedLog.afterState), null, 2) : "null"}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
