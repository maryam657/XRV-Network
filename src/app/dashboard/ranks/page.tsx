"use client";

import { useEffect, useState } from "react";
import { Award, ShieldCheck, CheckCircle2, TrendingUp, Sparkles } from "lucide-react";

export default function DashboardRanksPage() {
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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Ranks & Rewards Program</h1>
        <p className="text-xs text-slate-400 mt-1">Review your current standing, milestone unlocks, and next tier advancement criteria.</p>
      </div>

      {/* Current Rank Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-amber-500/20 via-slate-900 to-navy-900 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center font-black text-2xl shadow-lg">
            AU
          </div>
          <div>
            <span className="text-xs text-amber-300 font-semibold uppercase tracking-wider">Current Verified Status</span>
            <h2 className="text-2xl font-black text-white">{user?.rank || "Gold Executive"}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Tier 3 Regional Leadership Ranking</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-navy-950/80 border border-slate-800 text-right">
          <span className="text-xs text-slate-400 block">Next Tier Target</span>
          <span className="text-sm font-bold text-purple-400">Platinum Leader</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
        <div className="flex justify-between text-xs">
          <span className="text-slate-400 font-semibold">Tier Advancement Progress</span>
          <span className="text-brand-sky font-bold font-mono">68% Complete</span>
        </div>
        <div className="w-full h-3 bg-navy-950 rounded-full overflow-hidden border border-slate-800">
          <div className="h-full bg-gradient-to-r from-brand-blue via-brand-purple to-brand-sky rounded-full w-[68%]" />
        </div>
        <div className="flex justify-between text-[11px] text-slate-500">
          <span>Active Direct Partners: 3 / 5</span>
          <span>Target Milestone: Platinum</span>
        </div>
      </div>
    </div>
  );
}
