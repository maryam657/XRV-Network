import Link from "next/link";
import { Compass, Sparkles, Building2, Coins, ArrowRight } from "lucide-react";

export default function VisionPage() {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-400 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20">
            Our Vision
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            The Future of Fractionalized Real Estate & Community Networks
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Envisioning a decentralized landscape where digital token utilities and prime physical assets exist in harmonious equilibrium.
          </p>
        </div>

        <div className="space-y-8">
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-purple" />
              1. Tokenized Real Estate Accessibility
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              We envision a world where individual investors no longer face prohibitive capital barriers to prime real estate. Through transparent micro-syndications, community members will be able to co-participate in high-yield residential plots and commercial facilities.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Coins className="w-5 h-5 text-brand-sky" />
              2. Sustainable Incentive Structures
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Traditional affiliate schemes often fail due to lack of real economic backing. XRV Network replaces speculation with genuine real estate transaction revenues, creating an enduring incentive model that rewards genuine long-term value creators.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-400" />
              3. Institutional Bridge & Legal Governance
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              By working alongside licensed land developers, notary officials, and compliance custodians, XRV Network strives to create an institutional-grade bridge between traditional property registries and digital decentralized platforms.
            </p>
          </div>
        </div>

        <div className="text-center pt-4">
          <Link
            href="/roadmap"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-purple to-brand-blue hover:opacity-95 shadow-xl transition"
          >
            <span>Review Strategic Roadmap</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
