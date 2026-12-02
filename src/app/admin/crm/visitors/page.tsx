"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Globe,
  Search,
  Filter,
  Monitor,
  Smartphone,
  Tablet,
  Clock,
  Layers,
  CheckCircle,
  X,
  ExternalLink,
  ChevronRight,
  User,
  Activity,
  Download,
} from "lucide-react";

export default function CrmVisitorsPage() {
  const [visitors, setVisitors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [userType, setUserType] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("ALL");
  const [onlineCount, setOnlineCount] = useState(0);

  // Timeline Modal State
  const [selectedVisitor, setSelectedVisitor] = useState<any>(null);
  const [timelineLoading, setTimelineLoading] = useState(false);

  useEffect(() => {
    fetchVisitors();
  }, [userType, deviceFilter]);

  const fetchVisitors = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (userType !== "all") params.set("userType", userType);
      if (deviceFilter !== "ALL") params.set("device", deviceFilter);

      const res = await fetch(`/api/admin/crm/visitors?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setVisitors(json.visitors || []);
        setOnlineCount(json.onlineCount || 0);
      }
    } catch (err) {
      console.error("Failed to load visitors:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInspectTimeline = async (visitorId: string) => {
    try {
      setTimelineLoading(true);
      const res = await fetch(`/api/admin/crm/visitors?visitorId=${visitorId}`);
      if (res.ok) {
        const json = await res.json();
        setSelectedVisitor(json.visitor);
      }
    } catch (err) {
      console.error("Failed to fetch visitor timeline:", err);
    } finally {
      setTimelineLoading(false);
    }
  };

  const getDeviceIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case "mobile":
        return <Smartphone className="w-3.5 h-3.5 text-blue-400" />;
      case "tablet":
        return <Tablet className="w-3.5 h-3.5 text-purple-400" />;
      default:
        return <Monitor className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Globe className="w-6 h-6 text-brand-blue" />
            Visitors & Live Presence Explorer
          </h1>
          <p className="text-sm text-slate-400">
            Real-time platform visitors, clickstream trajectories, device telemetry, and conversion linking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {onlineCount} Online Now
          </div>
          <a
            href="/api/admin/crm/export?type=visitors"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </a>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by visitor ID, user name, landing page..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchVisitors()}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-blue"
            />
          </div>
          <button
            onClick={fetchVisitors}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition"
          >
            Search
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={userType}
            onChange={(e) => setUserType(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
          >
            <option value="all">All Visitors</option>
            <option value="registered">Logged-In / Registered Only</option>
            <option value="anonymous">Anonymous Visitors Only</option>
          </select>

          <select
            value={deviceFilter}
            onChange={(e) => setDeviceFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-brand-blue"
          >
            <option value="ALL">All Devices</option>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
            <option value="tablet">Tablet</option>
          </select>
        </div>
      </div>

      {/* Visitors Table & Mobile Stacked Cards */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        {/* Mobile Stacked Card View (< 768px) */}
        <div className="md:hidden divide-y divide-slate-800/60">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500">Loading visitors...</div>
          ) : visitors.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No visitor records found matching criteria.
            </div>
          ) : (
            visitors.map((v) => (
              <div key={v.id} className="p-4 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {v.userId ? (
                      <Link
                        href={`/admin/crm/users/${v.userId}`}
                        className="font-bold text-brand-blue hover:underline flex items-center gap-1.5"
                      >
                        <User className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{v.userName}</span>
                      </Link>
                    ) : (
                      <span className="text-slate-300 font-semibold italic flex items-center gap-1.5">
                        Anonymous Visitor
                      </span>
                    )}
                    <div className="text-[11px] text-slate-400 truncate">
                      {v.userEmail || v.anonymousToken}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        v.isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-600"
                      }`}
                    />
                    <span className="text-[10px] font-semibold">
                      {v.isOnline ? "Online" : "Offline"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Location & IP</span>
                    <span className="text-slate-200 font-mono text-[11px]">{v.ipAddress}</span>
                    <span className="text-[10px] text-slate-400 block">{v.country}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Device & Browser</span>
                    <span className="text-slate-200 capitalize">{v.deviceType}</span>
                    <span className="text-[10px] text-slate-400 block">{v.browser} • {v.os}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Landing Page</span>
                    <span className="font-mono text-slate-300 truncate block">{v.landingPage}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Engagement</span>
                    <span className="text-slate-200 font-semibold">{v.pagesViewed} pages ({v.durationSeconds}s)</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleInspectTimeline(v.id)}
                  className="w-full min-h-[44px] py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5"
                >
                  <Activity className="w-3.5 h-3.5 text-brand-blue" />
                  View Clickstream Timeline
                </button>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (>= 768px) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Visitor / User</th>
                <th className="py-3 px-4">Presence & IP</th>
                <th className="py-3 px-4">Environment</th>
                <th className="py-3 px-4">Landing Page & Source</th>
                <th className="py-3 px-4">Pages & Duration</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading visitors...
                  </td>
                </tr>
              ) : visitors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No visitor records found matching criteria.
                  </td>
                </tr>
              ) : (
                visitors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4">
                      {v.userId ? (
                        <div>
                          <Link
                            href={`/admin/crm/users/${v.userId}`}
                            className="font-medium text-brand-blue hover:underline flex items-center gap-1.5"
                          >
                            <User className="w-3.5 h-3.5" />
                            {v.userName}
                          </Link>
                          <div className="text-[11px] text-slate-400">{v.userEmail}</div>
                        </div>
                      ) : (
                        <div>
                          <span className="text-slate-400 italic flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                            Anonymous Visitor
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {v.anonymousToken.slice(0, 14)}...
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            v.isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-600"
                          }`}
                        />
                        <span className="font-mono text-xs">{v.ipAddress}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {v.country} {v.city ? `(${v.city})` : ""}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {getDeviceIcon(v.deviceType)}
                        <span className="capitalize">{v.deviceType}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {v.browser} &bull; {v.os}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs text-slate-200 truncate max-w-[180px]">
                        {v.landingPage}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {v.referrer ? `Ref: ${v.referrer}` : "Direct"}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-200 flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-slate-400" />
                        {v.pagesViewed} pages
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {v.durationSeconds}s duration
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">
                      <div>{new Date(v.lastSeenAt).toLocaleTimeString()}</div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(v.lastSeenAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleInspectTimeline(v.id)}
                        className="min-h-[36px] px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-md text-[11px] font-medium transition"
                      >
                        Timeline
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Timeline Inspection Modal — Bottom Sheet on Mobile */}
      {selectedVisitor && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-xl max-w-2xl w-full max-h-[85dvh] flex flex-col shadow-2xl pb-[env(safe-area-inset-bottom,0px)]">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand-blue" />
                  Visitor Clickstream Timeline
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedVisitor.linkedUser
                    ? `Linked User: ${selectedVisitor.linkedUser.fullName} (${selectedVisitor.linkedUser.email})`
                    : `Anonymous Token: ${selectedVisitor.anonymousToken}`}
                </p>
              </div>
              <button
                onClick={() => setSelectedVisitor(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Timeline */}
            <div className="p-5 overflow-y-auto space-y-6">
              {/* Meta summary */}
              <div className="grid grid-cols-3 gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Location</span>
                  <span className="text-slate-200 font-medium">
                    {selectedVisitor.country} {selectedVisitor.city ? `(${selectedVisitor.city})` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Environment</span>
                  <span className="text-slate-200 font-medium">
                    {selectedVisitor.browser} / {selectedVisitor.os} ({selectedVisitor.deviceType})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Total Sessions</span>
                  <span className="text-slate-200 font-medium">
                    {selectedVisitor.sessions?.length || 0} recorded
                  </span>
                </div>
              </div>

              {/* Sessions list */}
              <div className="space-y-4">
                <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
                  Session Events Clickstream
                </h4>

                {selectedVisitor.sessions?.length === 0 ? (
                  <p className="text-xs text-slate-500">No session events recorded yet.</p>
                ) : (
                  selectedVisitor.sessions.map((sess: any, sIdx: number) => (
                    <div
                      key={sess.id}
                      className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
                        <span className="font-semibold text-slate-300">
                          Session #{sIdx + 1} &bull; Started {new Date(sess.startedAt).toLocaleTimeString()}
                        </span>
                        <span className="text-slate-500">{sess.durationSeconds}s duration</span>
                      </div>

                      {/* Event steps */}
                      <div className="relative pl-5 space-y-2 border-l border-slate-800 ml-2">
                        {sess.events?.length === 0 ? (
                          <div className="text-[11px] text-slate-500">Landing visit recorded</div>
                        ) : (
                          sess.events.map((ev: any, eIdx: number) => (
                            <div key={ev.id} className="relative group">
                              <span className="absolute -left-[25px] top-1.5 w-2 h-2 rounded-full bg-brand-blue" />
                              <div className="text-xs flex items-center justify-between">
                                <span className="font-mono text-slate-200 font-medium">{ev.path}</span>
                                <span className="text-[10px] text-slate-500">
                                  {new Date(ev.timestamp).toLocaleTimeString()}
                                </span>
                              </div>
                              {ev.title && <div className="text-[11px] text-slate-400">{ev.title}</div>}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 flex items-center justify-between">
              {selectedVisitor.linkedUser ? (
                <Link
                  href={`/admin/crm/users/${selectedVisitor.linkedUser.id}`}
                  className="flex items-center gap-1.5 text-xs text-brand-blue hover:underline font-semibold"
                >
                  Open Full User 360 Profile <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <span className="text-xs text-slate-500">Visitor not yet converted to registered user.</span>
              )}
              <button
                onClick={() => setSelectedVisitor(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
