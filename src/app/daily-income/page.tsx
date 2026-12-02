import Link from "next/link";
import { ShieldAlert, AlertTriangle, FileText, TrendingUp, BarChart3 } from "lucide-react";

/**
 * COMPLIANCE NOTE:
 * XRV Network does NOT offer fixed daily income, guaranteed ROI, or passive returns.
 * This page has been updated to reflect the ledger statement view only.
 * Any previous "daily income" content has been removed to comply with the platform's hard rules.
 */

export default function TransactionHistoryPage() {
  return (
    <div className="min-h-screen bg-[#0B0E11] text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* Compliance Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/30 text-xs font-semibold uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5" />
            Earnings & Activity
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            Your Earnings Statement
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Track your affiliate commissions earned on completed real estate deals, wallet activity, and transaction history.
          </p>
        </div>

        {/* Critical Disclosure */}
        <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/40 text-red-200 flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
          <div className="text-sm space-y-2">
            <div className="font-bold text-red-300 text-base">Important: No Guaranteed Daily Income</div>
            <p className="text-red-200/90 leading-relaxed">
              XRV Network does <strong>NOT</strong> offer any fixed daily returns, guaranteed passive income, ROI, or profit-sharing pools. 
              Earnings are <strong>only</strong> generated through real, completed real estate transactions (property sales, rentals, listing fees). 
              There are no salary programs, no recruitment commissions, and no guaranteed yields of any kind.
            </p>
            <p className="text-red-200/80 text-xs">
              Digital asset prices can change. No profit is promised. This platform is for demonstration purposes only (TESTNET / MOCK).
            </p>
          </div>
        </div>

        {/* How You Can Earn */}
        <div className="bg-[#181A20] rounded-2xl p-6 border border-white/5 space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            How Legitimate Earnings Work
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Direct Property Sales",
                desc: "List and sell properties. Earn when a buyer completes a purchase through the platform.",
                badge: "Real Transaction Required",
                badgeColor: "emerald",
              },
              {
                title: "Rental Deals",
                desc: "List properties for rent. Earn rental fees and commissions when a tenancy is confirmed.",
                badge: "Real Transaction Required",
                badgeColor: "emerald",
              },
              {
                title: "Affiliate Commission",
                desc: "Refer a user who then completes a real property deal. You earn a single-level commission on that deal — not on sign-ups.",
                badge: "Single-Level Only",
                badgeColor: "blue",
              },
              {
                title: "Listing Fees",
                desc: "Platform service fees are charged transparently when a deal is confirmed. No hidden charges.",
                badge: "Transparent Fees",
                badgeColor: "purple",
              },
            ].map((item) => (
              <div key={item.title} className="bg-white/5 rounded-xl p-4 border border-white/5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-white text-sm">{item.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${
                    item.badgeColor === "emerald" ? "bg-emerald-500/20 text-emerald-400" :
                    item.badgeColor === "blue" ? "bg-blue-500/20 text-blue-400" :
                    "bg-purple-500/20 text-purple-400"
                  }`}>
                    {item.badge}
                  </span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What We Do NOT Offer */}
        <div className="bg-[#181A20] rounded-2xl p-6 border border-white/5 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            What XRV Network Does NOT Offer
          </h2>
          <ul className="space-y-2 text-sm text-slate-400">
            {[
              "Fixed daily income or ROI (e.g., 1% per day)",
              "Passive returns for holding tokens or depositing USDT",
              "Multi-level (MLM) commissions — only direct single-level affiliate commission on completed deals",
              "Salary programs based on team size or recruitment numbers",
              "Rank-based cash payouts tied to recruiting others",
              "Guaranteed profit from any investment or participation",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-red-400 mt-0.5 flex-shrink-0">✗</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* View Your Ledger */}
        <div className="text-center space-y-4">
          <p className="text-slate-400 text-sm">
            Your actual transaction history and wallet ledger are available in your dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 bg-amber-400 text-black font-bold px-6 py-3 rounded-xl hover:bg-amber-300 transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              Go to Dashboard
            </Link>
            <Link
              href="/affiliate"
              className="inline-flex items-center gap-2 border border-white/20 text-white/70 px-6 py-3 rounded-xl hover:bg-white/5 transition-colors"
            >
              <FileText className="w-4 h-4" />
              Affiliate Program Terms
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
