"use client";

import { useEffect, useState } from "react";
import { Users, Copy, Check, ArrowRight, ShieldAlert, Award } from "lucide-react";

export default function DashboardAffiliatePage() {
  const [user, setUser] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      });
  }, []);

  const referralLink = user ? `${window.location.origin}/register?ref=${user.referralCode}` : "";

  const handleCopy = () => {
    if (referralLink) {
      navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Direct Affiliate Program</h1>
        <p className="text-xs text-slate-400 mt-1">Manage your direct partner link, commission parameters, and onboarding resources.</p>
      </div>

      {/* Referral Link Box */}
      <div className="p-8 rounded-3xl bg-slate-900/90 border border-brand-blue/30 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">Your Unique Referral Link</h3>
            <p className="text-xs text-slate-400">Share with prospective investors, buyers, and team partners.</p>
          </div>
          <div className="px-3 py-1 rounded-xl bg-navy-950 text-brand-sky font-mono font-bold text-sm border border-brand-blue/40">
            {user?.referralCode}
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-2xl bg-navy-950 border border-slate-800">
          <input
            type="text"
            readOnly
            value={referralLink}
            className="flex-1 bg-transparent px-3 text-xs font-mono text-slate-300 focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold flex items-center gap-1.5 hover:bg-blue-600 transition shrink-0"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied!" : "Copy Link"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-xs text-slate-400 block">Direct Level 1 Rate</span>
            <span className="text-xl font-bold text-emerald-400 mt-1 block">5.0% Demo</span>
          </div>
          <div className="p-4 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-xs text-slate-400 block">Current Rank</span>
            <span className="text-xl font-bold text-brand-sky mt-1 block">{user?.rank}</span>
          </div>
          <div className="p-4 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-xs text-slate-400 block">Simulated Rewards</span>
            <span className="text-xl font-bold text-purple-400 mt-1 block">
              ${user?.demoAffiliateEarnings?.toFixed(2) || "320.00"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
