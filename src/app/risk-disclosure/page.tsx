import { AlertTriangle, ShieldCheck } from "lucide-react";

export default function RiskDisclosurePage() {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8 bg-slate-900/80 p-8 sm:p-12 rounded-3xl border border-amber-500/30">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Financial & Regulatory Risk Disclosure</h1>
            <p className="text-xs text-amber-300">Mandatory Platform Notice</p>
          </div>
        </div>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800 pt-6">
          <h2 className="text-base font-bold text-white">1. No Guarantee of Financial Returns</h2>
          <p>
            Participation in cryptocurrency ecosystems, digital token initiatives, and real estate markets inherently carries financial risk. Neither XRV NETWORK nor any of its contributors guarantee principal preservation, fixed daily returns, continuous liquidity, or future valuation appreciation.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">2. Token Status & Regulatory Approvals</h2>
          <p>
            The XRV Token described throughout this prototype represents a proposed utility architecture. Any prospective digital asset issuance, BEP-20 smart contract deployment, or secondary marketplace trading remains strictly contingent upon applicable securities, commodities, and AML regulations in relevant jurisdictions.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">3. Real Estate Transaction Risks</h2>
          <p>
            Physical property values, zoning classifications, rental yields, and liquidity can fluctuate due to macroeconomic factors, interest rate movements, and jurisdictional property laws.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-base font-bold text-white">4. Demonstration Environment</h2>
          <p>
            All figures, calculations, referral tree cascades, and simulated wallets in this software build operate exclusively within local development parameters. No real financial capital is transacted.
          </p>
        </section>
      </div>
    </div>
  );
}
