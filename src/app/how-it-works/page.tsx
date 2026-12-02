import Link from "next/link";
import { UserCheck, Key, Compass, Network, Award, ArrowRight } from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    {
      step: "01",
      title: "Create Your Account",
      desc: "Register in under 60 seconds. You receive an automatic unique referral code and enter the prototype dashboard.",
      icon: UserCheck,
    },
    {
      step: "02",
      title: "Explore the Ecosystem & Token Demo",
      desc: "Review token economics, simulated balances, and test our hypothetical daily income and participation models.",
      icon: Key,
    },
    {
      step: "03",
      title: "Browse Real Estate Opportunities",
      desc: "Explore residential plots, commercial developments, and houses for sale. Inquire directly or submit your own listings.",
      icon: Compass,
    },
    {
      step: "04",
      title: "Build Your Multi-Tier Network",
      desc: "Share your referral link with collaborators. Watch your network tree expand across Level 1, 2, and 3 tiers.",
      icon: Network,
    },
    {
      step: "05",
      title: "Advance Ranks & Unlock Perks",
      desc: "Climb from Bronze to Diamond Director to unlock governance voting, monthly bonus pools, and executive privileges.",
      icon: Award,
    },
  ];

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
            Step-by-Step Guide
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            How XRV Network Operates
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            A clear walkthrough of user onboarding, community network growth, token utility, and property acquisition.
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center gap-6 hover:border-slate-700 transition"
              >
                <div className="w-14 h-14 rounded-2xl bg-brand-blue/10 text-brand-sky flex items-center justify-center font-black text-xl shrink-0">
                  {s.step}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-1">{s.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 shadow-xl transition"
          >
            <span>Start Your Journey Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
