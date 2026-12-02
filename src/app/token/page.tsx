import Link from "next/link";
import { Coins, ShieldAlert, Cpu, ArrowUpRight, CheckCircle2, Lock, Sparkles, HelpCircle } from "lucide-react";

export default function TokenPage() {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/30 text-xs font-semibold uppercase tracking-wider">
            <Coins className="w-3.5 h-3.5" />
            XRV Ecosystem Token
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            XRV Utility Token Architecture
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Designed as the primary digital utility mechanism for platform governance, marketplace privileges, priority syndication, and network participation.
          </p>
        </div>

        {/* Demo Token Notice Banner */}
        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <div className="font-bold text-amber-300">Prototype Environment Notice</div>
            <p className="text-amber-200/90 leading-relaxed">
              Official token details pending announcement. For this initial local development prototype, no actual USDT deposits are accepted, no live blockchain wallets are connected, and no live token contracts are deployed. All numbers displayed are hypothetical sample figures.
            </p>
          </div>
        </div>

        {/* Token Specs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs uppercase tracking-wider text-slate-400">Token Name & Symbol</div>
            <div className="text-2xl font-black text-white mt-1">XRV Network (XRV)</div>
            <div className="text-xs text-brand-sky mt-2 font-mono">BEP-20 Standard (BNB Chain)</div>
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs uppercase tracking-wider text-slate-400">Total Planned Supply</div>
            <div className="text-2xl font-black text-white mt-1">100,000,000 XRV</div>
            <div className="text-xs text-brand-purple mt-2 font-mono">Fixed Maximum Cap</div>
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs uppercase tracking-wider text-slate-400">Demo Pegged Benchmark</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">1 XRV = 0.20 USDT</div>
            <div className="text-xs text-slate-400 mt-2 font-mono">Hypothetical prototype value</div>
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs uppercase tracking-wider text-slate-400">Contract Verification</div>
            <div className="text-2xl font-black text-amber-400 mt-1">Pending Audit</div>
            <div className="text-xs text-slate-400 mt-2 font-mono">Third-party cert pending</div>
          </div>
        </div>

        {/* Token Utility Section */}
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Planned Utility & Ecosystem Integration
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              The XRV token is engineered to unlock concrete utility throughout the platform rather than acting as a speculative instrument.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-navy-950/80 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-brand-sky flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-lg font-bold text-white">Marketplace Fee Discounts</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Platform participants holding verified tier balances enjoy up to 25% reductions in property transaction documentation and syndicate processing costs.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-navy-950/80 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-brand-purple flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-lg font-bold text-white">Priority Real Estate Whitelist</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Holders receive 48-hour advance access to new residential and commercial property launches before public marketing commences.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-navy-950/80 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="text-lg font-bold text-white">Community Governance</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Token-weighted voting proposals on new ecosystem integrations, regional property development expansions, and community pool parameters.
              </p>
            </div>
          </div>
        </div>

        {/* Proposed BEP-20 Conversion & Deposit Mechanism */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Proposed USDT & BEP-20 Network Mechanism
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Users may eventually participate using USDT through the Binance Smart Chain (BEP-20) network, subject to applicable terms, compliance audits, and regulatory approval.
            </p>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Low gas fees and high transaction throughput on BNB Chain.</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Transparent ledger settlement through automated smart contracts.</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Institutional compliance screening prior to live activation.</span>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-gradient-to-tr from-navy-900 to-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
              <span className="text-slate-400">Simulated Smart Contract</span>
              <span className="text-amber-400 font-mono">Status: Pending Deployment</span>
            </div>
            <div className="p-4 rounded-xl bg-navy-950 font-mono text-xs text-slate-400 break-all border border-slate-800/80">
              0x000000000000000000000000000000000000DEMO (Local Prototype Only)
            </div>
            <div className="text-xs text-slate-400 leading-relaxed">
              * Official token contract addresses will only be published through verified official communications and this domain upon mainnet release.
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-4 pt-6">
          <h3 className="text-xl font-bold text-white">Token Questions & Answers</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-sm font-semibold text-white mb-2">Can I transfer XRV tokens today?</div>
              <div className="text-xs text-slate-400 leading-relaxed">
                No. In this local prototype, balances are strictly simulated in the local SQLite database. No actual transfer transactions can be broadcast.
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="text-sm font-semibold text-white mb-2">What happens when mainnet launches?</div>
              <div className="text-xs text-slate-400 leading-relaxed">
                Registered platform members will be notified via verified announcements with comprehensive instructions on wallet connection and token claims.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

