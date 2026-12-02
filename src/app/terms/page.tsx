export default function TermsPage() {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8 bg-slate-900/80 p-8 sm:p-12 rounded-3xl border border-slate-800">
        <h1 className="text-3xl font-extrabold text-white">Terms and Conditions of Service</h1>
        <p className="text-xs text-slate-400">Last updated: November 2026</p>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">1. Scope of the Demonstration Platform</h2>
          <p>
            Welcome to the XRV NETWORK website and demonstration platform (&quot;Platform&quot;). The platform is currently configured as a local development prototype to evaluate frontend user experiences, mock database workflows, real estate listing architectures, and community reward modeling.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">2. Simulation of Financial Balances</h2>
          <p>
            All balances, including USDT representations, XRV token amounts, daily participation distributions, and multi-tier affiliate earnings, are strictly simulated demo metrics stored within a local database. They hold no legal tender status, cannot be redeemed for fiat currency, and do not represent a debt or enforceable financial obligation.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">3. Real Estate Listings</h2>
          <p>
            Properties showcased in the marketplace represent development portfolio samples. Any commercial transactions, leases, or purchases are subject to formal legal contracts, deed transfers, notary verification, and local jurisdiction compliance.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">4. User Account & Conduct</h2>
          <p>
            Users agree not to input malicious scripts, attempt unauthorized database manipulation, or misrepresent the platform as a licensed bank, investment fund, or guaranteed profit scheme.
          </p>
        </section>
      </div>
    </div>
  );
}
