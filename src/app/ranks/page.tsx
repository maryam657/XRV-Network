import Link from "next/link";
import { Award, ShieldCheck, CheckCircle2, Star, TrendingUp, Sparkles, AlertCircle } from "lucide-react";

export default function RanksPage() {
  const ranks = [
    {
      name: "Bronze Member",
      badge: "BR",
      color: "from-amber-700 to-amber-900",
      borderColor: "border-amber-700/40",
      requirements: "Register account and complete identity verification profile.",
      perks: ["Access to Real Estate Marketplace", "Direct referral code activation", "Standard platform support ticket queue"],
      salary: "To be announced",
      progress: "Current default starting tier",
    },
    {
      name: "Silver Partner",
      badge: "AG",
      color: "from-slate-400 to-slate-600",
      borderColor: "border-slate-500/40",
      requirements: "Maintain 3 active direct Level 1 referrals with active platform interaction.",
      perks: ["Level 2 affiliate override unlocked", "5% discount on marketplace listing fees", "Priority support ticket responses"],
      salary: "To be announced",
      progress: "Requires 3 direct referrals",
    },
    {
      name: "Gold Executive",
      badge: "AU",
      color: "from-amber-400 to-yellow-600",
      borderColor: "border-amber-400/50",
      requirements: "Maintain 5 direct referrals and reach team volume milestone (criteria pending official release).",
      perks: ["Level 3 affiliate override unlocked", "15% discount on marketplace listing fees", "Quarterly leadership webinar invitations"],
      salary: "To be announced",
      progress: "Requires 5 direct referrals + volume",
    },
    {
      name: "Platinum Leader",
      badge: "PT",
      color: "from-purple-500 to-indigo-600",
      borderColor: "border-purple-500/50",
      requirements: "Develop 2 Silver Partners in direct lines and achieve qualifying regional volume.",
      perks: ["Regional ambassador privileges", "Early bird real estate syndicate allocations", "Access to monthly leadership bonus pool"],
      salary: "To be announced",
      progress: "Leadership qualification criteria pending",
    },
    {
      name: "Diamond Director",
      badge: "DM",
      color: "from-sky-400 to-blue-600",
      borderColor: "border-sky-400/60",
      requirements: "Ecosystem advisory board election and global portfolio volume milestones.",
      perks: ["Executive governance advisory voting seat", "Dedicated account concierge", "Global profit-sharing pool allocation"],
      salary: "To be announced",
      progress: "Elite executive rank",
    },
  ];

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-semibold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            Leadership Recognition
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            Ranks and Salary Program
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Transparent progression pathways designed for community builders, syndicate facilitators, and regional ecosystem directors.
          </p>
        </div>

        {/* Prototype Notice */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Placeholder Notice:</strong> Specific qualification requirements and financial compensation structures are marked <em>&quot;To be announced&quot;</em> pending formal regulatory structuring and compliance audits. No fixed salaries are guaranteed.
          </p>
        </div>

        {/* Rank Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {ranks.map((rank) => (
            <div
              key={rank.name}
              className={`p-8 rounded-3xl bg-slate-900/80 border ${rank.borderColor} flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 shadow-xl`}
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${rank.color} flex items-center justify-center font-black text-xl text-white shadow-lg`}
                  >
                    {rank.badge}
                  </div>
                  <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-navy-950 text-slate-300 border border-slate-800">
                    {rank.salary}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{rank.name}</h3>
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  <strong>Requirements:</strong> {rank.requirements}
                </p>

                {/* Perks */}
                <div className="space-y-2 mb-6">
                  <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Privileges & Utility:
                  </div>
                  {rank.perks.map((perk, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-emerald shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Footer */}
              <div className="pt-4 border-t border-slate-800">
                <div className="text-[11px] text-slate-500 font-medium">Status: {rank.progress}</div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center pt-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-brand-purple hover:opacity-95 shadow-xl transition"
          >
            Check Your Rank On Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
