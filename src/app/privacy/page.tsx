export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8 bg-slate-900/80 p-8 sm:p-12 rounded-3xl border border-slate-800">
        <h1 className="text-3xl font-extrabold text-white">Privacy & Data Governance Policy</h1>
        <p className="text-xs text-slate-400">Effective Date: November 2026</p>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">1. Information We Collect</h2>
          <p>
            When registering on XRV Network, we collect your name, email address, hashed passwords, and optional referral connections. In this local demonstration, this data is retained exclusively on your local SQLite storage.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">2. Security & Password Storage</h2>
          <p>
            We implement industry-grade bcrypt cryptographic salt hashing. Your raw plaintext password is never recorded in any database table, log output, or frontend state.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">3. Cookies & Session Tokens</h2>
          <p>
            We utilize secure HTTP-only cookies storing JSON Web Tokens (JWT) for authentication state verification. We do not engage in third-party marketing ad tracking or cross-site tracking.
          </p>
        </section>

        <section className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">4. Zero Financial Data Retention</h2>
          <p>
            This prototype does not prompt for, receive, or store bank account details, credit card numbers, or private cryptocurrency wallet seed phrases.
          </p>
        </section>
      </div>
    </div>
  );
}
