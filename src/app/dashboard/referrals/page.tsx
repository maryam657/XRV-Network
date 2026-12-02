"use client";

import { useEffect, useState } from "react";
import { Users, User, ArrowUpRight, ShieldCheck, Mail, Calendar } from "lucide-react";

export default function DashboardReferralsPage() {
  const [referrals, setReferrals] = useState<any[]>([
    {
      id: "ref-1",
      name: "Sarah Chen",
      email: "sarah@xrvnetwork.com",
      tier: "Level 1 (Direct)",
      joinedDate: "2026-11-10",
      status: "Active",
      volume: "$1,890.00",
    },
    {
      id: "ref-2",
      name: "David Sterling",
      email: "david@xrvnetwork.com",
      tier: "Level 1 (Direct)",
      joinedDate: "2026-11-11",
      status: "Active",
      volume: "$920.00",
    },
    {
      id: "ref-3",
      name: "Marcus King",
      email: "marcus@xrvnetwork.com",
      tier: "Level 1 (Direct)",
      joinedDate: "2026-11-12",
      status: "Active",
      volume: "$540.00",
    },
  ]);

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Direct Referrals</h1>
        <p className="text-xs text-slate-400 mt-1">Review team members registered using your sponsor code.</p>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Direct Partners (Level 1)</h3>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold">
            {referrals.length} Registered
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-950/80 uppercase text-[10px] tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Tier</th>
                <th className="py-3 px-4">Joined Date</th>
                <th className="py-3 px-4">Simulated Volume</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {referrals.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-sans font-bold text-white flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-brand-sky flex items-center justify-center text-xs">
                      {r.name.charAt(0)}
                    </div>
                    <span>{r.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-sans">{r.email}</td>
                  <td className="py-3.5 px-4 text-brand-sky font-sans">{r.tier}</td>
                  <td className="py-3.5 px-4 text-slate-400">{r.joinedDate}</td>
                  <td className="py-3.5 px-4 text-emerald-400 font-bold">{r.volume}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-sans">
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
