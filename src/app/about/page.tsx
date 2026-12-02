import Link from "next/link";
import { ShieldCheck, Target, Users, Building2, Globe, Award } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
            About XRV Network
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            Bridging Digital Innovation & Tangible Real Estate
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            XRV Network was created to provide a unified platform combining modern digital participation, affiliate network expansion, and verified real estate syndications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-brand-sky flex items-center justify-center font-bold">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Our Mission</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              To democratize access to digital asset ecosystems while anchoring participant value to premier real-world property developments.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-brand-purple flex items-center justify-center font-bold">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Global Reach</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Connecting community leaders, developers, and investors across Europe, the Middle East, Asia, and North America.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Compliance First</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Structured from the ground up for strict regulatory alignment, transparent database recording, and cryptographic data security.
            </p>
          </div>
        </div>

        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-slate-900 to-navy-900 border border-slate-800 space-y-6">
          <h2 className="text-2xl font-bold text-white">Ecosystem Evolution</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Unlike projects that exist only as speculative tokens with no fundamental economic drivers, XRV Network integrates active real estate listings. Members can leverage community network perks, track property inquiries, and participate in syndicated projects.
          </p>
          <div className="pt-2">
            <Link
              href="/ecosystem"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-blue text-white text-xs font-semibold hover:bg-blue-600 transition"
            >
              Explore Full Ecosystem
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
