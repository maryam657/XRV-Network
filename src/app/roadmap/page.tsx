import Link from "next/link";
import { CheckCircle2, Clock, Calendar, ArrowRight } from "lucide-react";

export default function RoadmapPage() {
  const milestones = [
    {
      phase: "Phase 1: Architecture & Prototype",
      status: "COMPLETED",
      items: [
        "Core brand architecture & design system finalized",
        "Prisma SQLite database modeling and initial migration",
        "Cryptographic user authentication & role-based permissions",
        "Public website & ecosystem modules deployed locally",
        "Real estate marketplace with catalog, filter, and detail pages",
      ],
    },
    {
      phase: "Phase 2: Alpha Testing & Legal Curation",
      status: "CURRENT",
      items: [
        "Comprehensive user dashboard & admin management console",
        "Property submission and approval workflow testing",
        "Customer support ticket ticketing engine & status sync",
        "Regulatory compliance frameworks & legal disclosures drafted",
        "Smart contract security auditor selections",
      ],
    },
    {
      phase: "Phase 3: Testnet & Token Demonstration",
      status: "UPCOMING",
      items: [
        "BNB Chain (BEP-20) smart contract testnet deployment",
        "Decentralized wallet connect integration (Web3)",
        "Automated USDT mock deposit and token issuance simulator",
        "First certified real estate syndicate pilot in UAE & UK",
      ],
    },
    {
      phase: "Phase 4: Mainnet & Global Syndicate Expansion",
      status: "PLANNED",
      items: [
        "Mainnet official token generation event (TGE)",
        "DEX liquidity pool pairing and staking pools launch",
        "Expansion into 10+ international metropolitan markets",
        "Decentralized autonomous governance (DAO) activation",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
            Development Milestones
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
            XRV Network Strategic Roadmap
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Our multi-phase journey from this initial local prototype to fully licensed global real estate tokenization.
          </p>
        </div>

        <div className="space-y-8">
          {milestones.map((m, idx) => (
            <div
              key={m.phase}
              className={`p-8 rounded-3xl bg-slate-900/80 border ${
                m.status === "COMPLETED"
                  ? "border-emerald-500/40"
                  : m.status === "CURRENT"
                  ? "border-brand-sky/60 shadow-lg shadow-brand-sky/10"
                  : "border-slate-800"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h3 className="text-xl font-bold text-white">{m.phase}</h3>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-mono font-semibold self-start sm:self-auto ${
                    m.status === "COMPLETED"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : m.status === "CURRENT"
                      ? "bg-blue-500/20 text-brand-sky border border-brand-blue/40"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {m.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {m.items.map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        m.status === "COMPLETED" ? "text-emerald-400" : "text-brand-sky"
                      }`}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
