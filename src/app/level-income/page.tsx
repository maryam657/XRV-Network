import Link from "next/link";
import { ShieldAlert, Award, TrendingUp, AlertTriangle } from "lucide-react";

/**
 * COMPLIANCE NOTE:
 * This page previously described multi-level income. That content has been removed.
 * XRV Network is single-level affiliate ONLY — commission on direct referrals' completed deals.
 * No multi-level, no MLM, no recruitment-based payouts.
 */

export default function AffiliateTermsPage() {
  return (
    <div className="min-h-screen bg-[#0B0E11] text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/30 text-xs font-semibold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            Affiliate Program
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            Single-Level Affiliate Program
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Earn real commissions by referring clients who complete genuine property transactions — not by recruiting members.
          </p>
        </div>

        {/* Critical Notice */}
        <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/40 text-red-200 flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
          <div className="text-sm space-y-2">
            <div className="font-bold text-red-300 text-base">No Multi-Level / No MLM Structure</div>
            <p className="text-red-200/90 leading-relaxed">
              XRV Network is <strong>NOT</strong> a multi-level marketing (MLM) scheme. The affiliate program is strictly 
              <strong> single-level</strong>: you earn a commission only when someone you directly referred completes a 
              real property deal. You do <strong>NOT</strong> earn from their referrals' referrals (no Level 2, Level 3, etc.). 
              There are no recruitment bonuses, sign-up commissions, or payouts for deposits alone.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-[#181A20] rounded-2xl p-6 border border-white/5 space-y-5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            How the Affiliate Program Works
          </h2>

          <div className="space-y-4">
            {[
              {
                step: "1",
                title: "Get Your Referral Code",
                desc: "Sign up and receive a unique referral link from your dashboard. Share it with potential property buyers, sellers, or renters.",
              },
              {
                step: "2",
                title: "Your Referral Signs Up & Transacts",
                desc: "When someone uses your referral link to register and then completes a qualifying real estate deal (property purchase, confirmed rental, or paid listing fee), that deal is tracked.",
              },
              {
                step: "3",
                title: "Commission Credited After Deal Completion",
                desc: "Once the deal is fully confirmed and payment settled, a single-level commission is credited to your wallet. Commission rates vary by deal type (see below).",
              },
              {
                step: "4",
                title: "Withdraw Your Earnings",
                desc: "Earned commissions appear in your affiliate payable ledger. Request withdrawal subject to minimum thresholds and verification.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-amber-400/20 text-amber-400 font-bold text-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">{item.title}</h3>
                  <p className="text-slate-400 text-xs leading-relaxed mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Commission Rates */}
        <div className="bg-[#181A20] rounded-2xl p-6 border border-white/5 space-y-4">
          <h2 className="text-xl font-bold text-white">Commission Structure</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left text-white/50 font-normal pb-3">Deal Type</th>
                  <th className="text-left text-white/50 font-normal pb-3">Commission</th>
                  <th className="text-left text-white/50 font-normal pb-3">Trigger</th>
                </tr>
              </thead>
              <tbody className="space-y-2">
                {[
                  { type: "Property Sale", rate: "1–2% of deal value", trigger: "Deal fully confirmed" },
                  { type: "Property Rental", rate: "0.5–1% of annual rent", trigger: "Tenancy confirmed" },
                  { type: "Listing Fee", rate: "10% of listing fee", trigger: "Listing fee paid" },
                  { type: "Deposit / Sign-up", rate: "None (₀)", trigger: "N/A — not eligible" },
                  { type: "Recruitment", rate: "None (₀)", trigger: "N/A — not eligible" },
                ].map((row) => (
                  <tr key={row.type} className="border-b border-white/5">
                    <td className="py-3 text-white">{row.type}</td>
                    <td className={`py-3 font-semibold ${row.rate === "None (₀)" ? "text-red-400" : "text-emerald-400"}`}>{row.rate}</td>
                    <td className="py-3 text-white/50 text-xs">{row.trigger}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-white/30 mt-2">
            * All rates are illustrative for the demo prototype. Final rates subject to platform terms.
          </p>
        </div>

        {/* Not Eligible */}
        <div className="bg-[#181A20] rounded-2xl p-6 border border-white/5 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            What Does NOT Earn Commission
          </h2>
          <ul className="space-y-2 text-sm text-slate-400">
            {[
              "Signing up without completing any property deal",
              "Depositing USDT to your wallet",
              "Your referrals recruiting other users (no Level 2 / multi-level)",
              "Holding tokens or maintaining a balance",
              "Referring users who only browse but don't transact",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-red-400 mt-0.5 flex-shrink-0">✗</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4">
          <Link
            href="/dashboard/affiliate"
            className="inline-flex items-center gap-2 bg-amber-400 text-black font-bold px-6 py-3 rounded-xl hover:bg-amber-300 transition-colors"
          >
            <Award className="w-4 h-4" />
            View My Affiliate Dashboard
          </Link>
          <p className="text-xs text-white/30">
            ⚠️ Digital asset prices can change. No profit is promised. TESTNET / MOCK ONLY.
          </p>
        </div>
      </div>
    </div>
  );
}
