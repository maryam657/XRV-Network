import Link from "next/link";
import { Layers, Coins, TrendingUp, Users, Award, Home, ArrowRight, ShieldCheck } from "lucide-react";

export default function EcosystemPage() {
  const modules = [
    {
      title: "XRV Token System",
      desc: "Proposed BEP-20 ecosystem token facilitating priority marketplace booking, fee reductions, and community voting.",
      link: "/token",
      icon: Coins,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      title: "Daily Income System",
      desc: "Participation-based pool rewards derived from real platform activity and distributed transparently among eligible tiers.",
      link: "/daily-income",
      icon: TrendingUp,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Direct Affiliate Income",
      desc: "Personal referral rewards linking direct participants into your tier 1 network with real-time dashboard analytics.",
      link: "/affiliate",
      icon: Users,
      color: "text-brand-sky",
      bg: "bg-blue-500/10",
    },
    {
      title: "Level & Profit Sharing",
      desc: "Cascading multi-tier organizational structure rewarding team development and regional leadership volume.",
      link: "/level-income",
      icon: Layers,
      color: "text-brand-violet",
      bg: "bg-violet-500/10",
    },
    {
      title: "Ranks & Salary Program",
      desc: "Five-tier achievement ladder from Bronze to Diamond with milestone badges, executive pools, and governance rights.",
      link: "/ranks",
      icon: Award,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      title: "Real Estate Marketplace",
      desc: "Verified residential plots, commercial land, villas for sale, executive rentals, and resale opportunities.",
      link: "/real-estate",
      icon: Home,
      color: "text-brand-sky",
      bg: "bg-sky-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
            Ecosystem Overview
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            The Complete XRV Network Ecosystem
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Six synergistic pillars built to empower network leaders, property buyers, and digital community builders.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between group shadow-lg"
              >
                <div>
                  <div className={`w-14 h-14 rounded-2xl ${m.bg} ${m.color} flex items-center justify-center mb-6`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-sky transition">
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">{m.desc}</p>
                </div>
                <Link
                  href={m.link}
                  className="inline-flex items-center gap-2 text-xs font-bold text-brand-sky hover:underline"
                >
                  <span>Explore Module</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
