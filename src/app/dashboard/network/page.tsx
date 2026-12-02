"use client";

import { useEffect, useState } from "react";
import { GitBranch, User, ChevronDown, Sparkles, ArrowDown } from "lucide-react";

export default function DashboardNetworkPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      });
  }, []);

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Network Structure & Matrix</h1>
        <p className="text-xs text-slate-400 mt-1">Interactive multi-level organization tree mapping your downline connections.</p>
      </div>

      <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-8">
        <div className="flex flex-col items-center space-y-6">
          {/* Root Node: You */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-purple text-white border-2 border-brand-sky text-center w-72 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-2 text-white font-black text-base">
              YOU
            </div>
            <div className="font-extrabold text-sm">{user?.fullName || "Primary Account"}</div>
            <div className="text-xs text-white/80 font-mono mt-0.5">Code: {user?.referralCode}</div>
            <div className="text-[10px] text-amber-300 font-semibold mt-1 uppercase tracking-wider">
              {user?.rank}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-0.5 h-6 bg-slate-700" />
            <ArrowDown className="w-4 h-4 text-slate-500 -mt-1" />
          </div>

          {/* Level 1 Nodes */}
          <div className="w-full">
            <div className="text-center text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-4">
              Level 1: Direct Network (5% Demo Override)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <div className="p-4 rounded-xl bg-navy-950 border border-emerald-500/40 text-center">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-1 text-xs font-bold">
                  L1
                </div>
                <div className="text-sm font-bold text-white">Sarah Chen</div>
                <div className="text-[10px] text-slate-400 font-mono">Code: XRVSARAH9</div>
                <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">Active</span>
              </div>

              <div className="p-4 rounded-xl bg-navy-950 border border-emerald-500/40 text-center">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-1 text-xs font-bold">
                  L1
                </div>
                <div className="text-sm font-bold text-white">David Sterling</div>
                <div className="text-[10px] text-slate-400 font-mono">Code: XRVDAVID3</div>
                <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">Active</span>
              </div>

              <div className="p-4 rounded-xl bg-navy-950 border border-emerald-500/40 text-center">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-1 text-xs font-bold">
                  L1
                </div>
                <div className="text-sm font-bold text-white">Marcus King</div>
                <div className="text-[10px] text-slate-400 font-mono">Code: XRVUSER4</div>
                <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">Active</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-0.5 h-6 bg-slate-700" />
            <ArrowDown className="w-4 h-4 text-slate-500 -mt-1" />
          </div>

          {/* Level 2 Nodes */}
          <div className="w-full">
            <div className="text-center text-xs font-semibold text-brand-sky uppercase tracking-wider mb-4">
              Level 2: Secondary Network (3% Demo Override)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
              <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 text-center text-xs">
                <div className="font-bold text-white">Elena Rostova</div>
                <div className="text-[10px] text-slate-400">Via Sarah</div>
              </div>
              <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 text-center text-xs">
                <div className="font-bold text-white">Liam Patel</div>
                <div className="text-[10px] text-slate-400">Via Sarah</div>
              </div>
              <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 text-center text-xs">
                <div className="font-bold text-white">Chloe Dubois</div>
                <div className="text-[10px] text-slate-400">Via David</div>
              </div>
              <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 text-center text-xs">
                <div className="font-bold text-white">Tariq Mansoor</div>
                <div className="text-[10px] text-slate-400">Via Marcus</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
