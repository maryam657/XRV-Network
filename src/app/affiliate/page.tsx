import Link from "next/link";
import { Users, UserPlus, Share2, DollarSign, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

export default function AffiliatePage() {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-500/10 text-brand-sky border border-brand-blue/30 text-xs font-semibold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            Direct Referral Model
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            Direct Affiliate Program
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Empowering partners to invite friends, investors, and property enthusiasts with real-time tracking, unique codes, and tiered commission preview.
          </p>
        </div>

        {/* 3 Step Workflow */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4 relative overflow-hidden">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-brand-sky flex items-center justify-center font-bold text-xl">
              1
            </div>
            <h3 className="text-xl font-bold text-white">Get Your Referral Code</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Upon account creation, your profile instantly provisions a unique alpha-numeric code and direct shareable link stored securely in the database.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4 relative overflow-hidden">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-brand-purple flex items-center justify-center font-bold text-xl">
              2
            </div>
            <h3 className="text-xl font-bold text-white">Share Your Network Link</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Invite friends, co-investors, and real estate buyers. When they register with your code, they are permanently linked under your tier 1 network.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4 relative overflow-hidden">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xl">
              3
            </div>
            <h3 className="text-xl font-bold text-white">Track Demo Rewards</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Monitor your team growth, referral count, and simulated bonus calculations directly on your personal live dashboard.
            </p>
          </div>
        </div>

        {/* Interactive Demo Code Preview Box */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-slate-900 via-navy-900 to-slate-900 border border-brand-blue/30 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Affiliate Link Preview</h2>
              <p className="text-xs text-slate-400 mt-1">This is how your customized referral mechanism functions</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-brand-sky border border-blue-500/30 text-xs font-mono">
              Live DB Synced
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-sm">
            <div className="text-brand-sky break-all">
              https://xrvnetwork.com/register?ref=<span className="text-white font-bold">XRVALEX7</span>
            </div>
            <Link
              href="/register?ref=XRVALEX7"
              className="px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-sans font-semibold shrink-0 hover:bg-blue-600 transition"
            >
              Test Referral Link
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-xs text-slate-400">Direct Level 1 Reward</div>
              <div className="text-xl font-bold text-emerald-400 mt-1">5% Demo Rate</div>
              <div className="text-[11px] text-slate-500 mt-0.5">On initial package participation</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-xs text-slate-400">Minimum Active Referrals</div>
              <div className="text-xl font-bold text-brand-sky mt-1">1 Direct Member</div>
              <div className="text-[11px] text-slate-500 mt-0.5">To unlock dashboard analytics</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-xs text-slate-400">Payout Settlement</div>
              <div className="text-xl font-bold text-purple-400 mt-1">Instant Demo Credit</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Reflected in local account balance</div>
            </div>
          </div>
        </div>

        {/* Regulatory & Prototype Notice */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 space-y-2">
          <div className="font-semibold text-slate-300">Regulatory & Compliance Terms</div>
          <p className="leading-relaxed">
            All commissions and referral statistics inside this prototype are non-redeemable simulated balances. Real referral programs will operate under strict regulatory compliance and guidelines applicable in participating jurisdictions.
          </p>
        </div>

        <div className="text-center pt-2">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-blue via-brand-purple to-brand-violet hover:opacity-95 shadow-xl transition"
          >
            <span>Register & Obtain Referral Code</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
