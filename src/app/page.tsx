import Link from "next/link";
import { 
  ShieldCheck, 
  Coins, 
  TrendingUp, 
  Users, 
  Award, 
  Home, 
  ArrowRight, 
  CheckCircle2, 
  HelpCircle, 
  Building2, 
  Sparkles, 
  Layers, 
  Lock, 
  Compass, 
  ChevronRight,
  ExternalLink,
  DollarSign
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const revalidate = 0;

export default async function HomePage() {
  let featuredProperties: any[] = [];
  let faqs: any[] = [];

  try {
    featuredProperties = await prisma.property.findMany({
      where: { isFeatured: true, status: "APPROVED" },
      take: 3,
    });
    faqs = await prisma.faq.findMany({
      where: { isPublished: true },
      take: 6,
      orderBy: { order: "asc" },
    });
  } catch (e) {
    // Database might be warming up
  }

  return (
    <div className="flex flex-col min-h-screen bg-navy-950 text-slate-100">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-36 bg-tech-grid">
        {/* Futuristic glowing ambient lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-brand-blue/20 via-brand-purple/20 to-brand-sky/15 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-12 left-10 w-72 h-72 bg-brand-emerald/10 blur-[90px] pointer-events-none rounded-full" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-brand-violet/15 blur-[100px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
            {/* Pill tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-brand-sky/30 shadow-lg shadow-brand-sky/10 mb-8 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-brand-sky" />
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-sky">
                Next-Gen Multi-Opportunity Platform
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-xs text-slate-400">Local Prototype Preview</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6">
              Welcome to{" "}
              <span className="bg-gradient-to-r from-brand-sky via-brand-purple to-brand-violet bg-clip-text text-transparent">
                XRV NETWORK
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl sm:text-2xl font-semibold text-slate-200 mb-6">
              A Multi-Opportunity Digital & Real Estate Ecosystem
            </p>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed">
              Explore digital innovation, affiliate networking, token-based participation, and real estate opportunities through one connected ecosystem.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <Link
                href="/ecosystem"
                className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-brand-blue via-brand-purple to-brand-violet hover:opacity-95 shadow-xl shadow-brand-blue/30 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5"
              >
                <span>Explore Ecosystem</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition flex items-center justify-center gap-2"
              >
                <span>Join XRV Network</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>

            {/* Key Metrics / Trust Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 w-full pt-10 border-t border-slate-800/60">
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-center">
                <div className="text-2xl sm:text-3xl font-extrabold text-brand-sky">100%</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Transparent Architecture</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-center">
                <div className="text-2xl sm:text-3xl font-extrabold text-brand-purple">BEP-20</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Proposed Token Standard</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-center">
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">Multi-Tier</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Affiliate Structure</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-center">
                <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">Prime RWA</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Real Estate Marketplace</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. ABOUT XRV NETWORK */}
      <section className="py-20 bg-navy-900/60 border-t border-slate-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500/10 text-brand-sky text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                About Our Foundation
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Pioneering a Convergence of Digital Assets & Tangible Property
              </h2>
              <p className="text-slate-300 leading-relaxed">
                XRV Network was conceptualized to eliminate the divide between dynamic digital technology models and solid, real-world asset stability. By uniting community-driven affiliate networking, transparent token mechanics, and institutional-grade real estate opportunities, we offer our members an integrated digital home.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-emerald shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">
                    <strong>Synergistic Ecosystem:</strong> Token utility powers real estate booking privileges and tiered affiliate commissions.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-emerald shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">
                    <strong>Institutional Standards:</strong> Professional listing curation, KYC readiness, and verified property due diligence.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-brand-emerald shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">
                    <strong>Meritocratic Advancement:</strong> Structured rank ladders rewarding active community leadership and network volume.
                  </span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand-sky hover:text-white transition"
                >
                  <span>Read our full organizational background</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Graphic Showcase Card */}
            <div className="relative">
              <div className="relative p-8 rounded-3xl bg-gradient-to-b from-slate-800/80 to-navy-900/90 border border-slate-700 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between pb-6 border-b border-slate-700/60 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-blue/20 text-brand-sky flex items-center justify-center font-bold">
                      X
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">XRV Network Hub</div>
                      <div className="text-xs text-slate-400">Operational Architecture</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                    Online & Active
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Coins className="w-5 h-5 text-purple-400" />
                      <span className="text-sm font-medium text-slate-200">XRV Utility Token</span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
                      BEP-20 Demo
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm font-medium text-slate-200">Daily Participation Pool</span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                      Dynamic Model
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-blue-400" />
                      <span className="text-sm font-medium text-slate-200">Affiliate Matrix & Ranks</span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">
                      Tiered Rewards
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-amber-400" />
                      <span className="text-sm font-medium text-slate-200">Global Real Estate Market</span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
                      5 Categories
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500 text-center">
                  * Prototype visualization. All data subject to official governance ratification.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR ECOSYSTEM */}
      <section id="ecosystem" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
              Integrated Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-4 mb-4">
              Explore Our Core Ecosystem Pillars
            </h2>
            <p className="text-slate-400 text-base sm:text-lg">
              Six interconnected modules crafted to provide holistic digital engagement and real property value creation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Card 1: XRV Token */}
            <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-brand-purple/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg hover:shadow-brand-purple/10">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 text-brand-purple flex items-center justify-center mb-6 group-hover:scale-110 transition duration-300">
                <Coins className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-purple transition">
                XRV Token System
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Proposed BEP-20 ecosystem token serving platform utility, marketplace discounts, staking privilege, and community voting rights.
              </p>
              <Link
                href="/token"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-purple hover:underline"
              >
                <span>View Token Details</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 2: Daily Income */}
            <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-emerald-500/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg hover:shadow-emerald-500/10">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-brand-emerald flex items-center justify-center mb-6 group-hover:scale-110 transition duration-300">
                <TrendingUp className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-emerald transition">
                Daily Income System
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Transparent community-shared reward distribution model based on active platform engagement, transaction turnover, and pool rules.
              </p>
              <Link
                href="/daily-income"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:underline"
              >
                <span>Explore Daily Model</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 3: Direct Affiliate */}
            <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-brand-blue/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg hover:shadow-brand-blue/10">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-brand-blue flex items-center justify-center mb-6 group-hover:scale-110 transition duration-300">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-blue transition">
                Direct Affiliate Program
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Generate immediate commissions through personal invitations. Receive a unique referral code stored in your secure account profile.
              </p>
              <Link
                href="/affiliate"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-sky hover:underline"
              >
                <span>Direct Referral Guide</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 4: Level Income */}
            <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-brand-violet/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg hover:shadow-brand-violet/10">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/10 text-brand-violet flex items-center justify-center mb-6 group-hover:scale-110 transition duration-300">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-violet transition">
                Level & Profit Sharing
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Multi-tier organizational architecture allowing leadership overrides and shared ecosystem pool allocations across team depths.
              </p>
              <Link
                href="/level-income"
                className="inline-flex items-center gap-2 text-sm font-semibold text-violet-400 hover:underline"
              >
                <span>View Multi-Level Matrix</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 5: Ranks & Salary */}
            <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-amber-500/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg hover:shadow-amber-500/10">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-6 group-hover:scale-110 transition duration-300">
                <Award className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-amber-400 transition">
                Ranks & Rewards Program
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Ascend through Bronze, Silver, Gold, Platinum, and Diamond tiers. Unlock leadership recognition, badges, and recurring milestone perks.
              </p>
              <Link
                href="/ranks"
                className="inline-flex items-center gap-2 text-sm font-semibold text-amber-400 hover:underline"
              >
                <span>Review Rank Criteria</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 6: Real Estate */}
            <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-brand-sky/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg hover:shadow-brand-sky/10">
              <div className="w-14 h-14 rounded-2xl bg-sky-500/10 text-brand-sky flex items-center justify-center mb-6 group-hover:scale-110 transition duration-300">
                <Home className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-sky transition">
                Real Estate Marketplace
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Curated property portfolio covering residential plots, commercial land, luxury houses for sale, executive rentals, and prime resale units.
              </p>
              <Link
                href="/real-estate"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-sky hover:underline"
              >
                <span>Browse All Properties</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. XRV TOKEN SHOWCASE */}
      <section className="py-20 bg-gradient-to-b from-navy-950 via-slate-900/80 to-navy-950 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-navy-900/90 via-slate-900/90 to-navy-900/90 border border-purple-500/30 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-96 h-96 bg-brand-purple/10 blur-[80px] pointer-events-none rounded-full" />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center relative z-10">
              <div className="lg:col-span-2 space-y-4">
                <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-semibold uppercase tracking-wider border border-purple-500/20">
                  XRV Token System Preview
                </span>
                <h3 className="text-3xl font-extrabold text-white">
                  The Digital Fuel Powering the XRV Ecosystem
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  The XRV Token is engineered to bridge platform utility with high-value transactional perks. In our live roadmap, members will be able to utilize BEP-20 USDT integration subject to jurisdictional regulatory clearance.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4">
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="text-xs text-slate-400">Target Network</div>
                    <div className="text-base font-bold text-brand-sky mt-0.5">BNB Chain (BEP-20)</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="text-xs text-slate-400">Total Supply</div>
                    <div className="text-base font-bold text-brand-purple mt-0.5">100,000,000 XRV</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 col-span-2 sm:col-span-1">
                    <div className="text-xs text-slate-400">Contract Status</div>
                    <div className="text-base font-bold text-amber-400 mt-0.5">Pending Announcement</div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-navy-950 border border-purple-500/40 text-center space-y-4 shadow-xl">
                <div className="w-16 h-16 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center mx-auto text-2xl font-black">
                  XRV
                </div>
                <div>
                  <div className="text-lg font-bold text-white">Demo Token Metrics</div>
                  <div className="text-xs text-slate-400 mt-1">Simulated local development values</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-left space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Demo Pegged Value:</span>
                    <span className="font-semibold text-emerald-400">1 XRV ~ 0.20 USDT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Simulated Holder Base:</span>
                    <span className="font-semibold text-slate-200">14,280+ Members</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Marketplace Fee Discount:</span>
                    <span className="font-semibold text-purple-300">Up to 25% Off</span>
                  </div>
                </div>
                <Link
                  href="/token"
                  className="block w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white text-xs font-bold uppercase tracking-wider hover:opacity-95 transition"
                >
                  Explore Token Whitepaper
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. REAL ESTATE MARKETPLACE PREVIEW */}
      <section className="py-24 bg-navy-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
                Premium Real Estate
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
                Featured Properties & Investment Plots
              </h2>
              <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-xl">
                Explore verified opportunities across residential plots, commercial zones, turnkey villas, and corporate leases.
              </p>
            </div>
            <div className="mt-6 md:mt-0">
              <Link
                href="/real-estate"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition border border-slate-700"
              >
                <span>View Full Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProperties.length > 0 ? (
              featuredProperties.map((prop) => {
                let imgList: string[] = [];
                try {
                  imgList = JSON.parse(prop.images);
                } catch {
                  imgList = ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80"];
                }
                const mainImage = imgList[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80";

                return (
                  <div
                    key={prop.id}
                    className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden hover:border-brand-sky/50 transition-all duration-300 group flex flex-col"
                  >
                    {/* Image thumbnail */}
                    <div className="relative h-56 w-full overflow-hidden bg-slate-950">
                      <img
                        src={mainImage}
                        alt={prop.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-navy-950/80 backdrop-blur-md text-brand-sky border border-brand-sky/30">
                          {prop.category.replace("_", " ")}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/90 text-white shadow-lg">
                          ${(prop.priceDisplay || prop.price || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
                          <Compass className="w-3.5 h-3.5 text-brand-sky" />
                          <span>{prop.locationCity ? `${prop.locationCity}, ${prop.locationCountry}` : prop.location}</span>
                        </div>
                        <h4 className="text-lg font-bold text-white group-hover:text-brand-sky transition line-clamp-1 mb-2">
                          {prop.title}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                          {prop.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="text-xs text-slate-300 font-medium">
                          Area: <span className="text-white">{prop.size}</span>
                        </div>
                        <Link
                          href={`/real-estate/${prop.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-sky hover:text-white transition"
                        >
                          <span>View Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-3 text-center py-12 text-slate-400">
                Loading real estate catalog...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. RANKS AND REWARDS HIGHLIGHT */}
      <section className="py-20 bg-navy-900/40 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
              Recognition & Salary Program
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 mb-3">
              Ascend Through Structured Leadership Tiers
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Progressive recognition designed to honor community architects, volume leaders, and regional ecosystem ambassadors.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Bronze */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center relative overflow-hidden">
              <div className="w-12 h-12 rounded-xl bg-amber-800/20 text-amber-600 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                BR
              </div>
              <h4 className="text-base font-bold text-white mb-1">Bronze Member</h4>
              <div className="text-xs text-slate-400 mb-3">Base Entry Level</div>
              <div className="p-2.5 rounded-lg bg-navy-950 text-xs text-slate-300 font-mono">
                Direct Referrals: Active
              </div>
            </div>

            {/* Silver */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-700 text-center relative overflow-hidden">
              <div className="w-12 h-12 rounded-xl bg-slate-400/20 text-slate-300 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                AG
              </div>
              <h4 className="text-base font-bold text-white mb-1">Silver Partner</h4>
              <div className="text-xs text-slate-400 mb-3">Network Builder</div>
              <div className="p-2.5 rounded-lg bg-navy-950 text-xs text-slate-300 font-mono">
                Level 2 Override
              </div>
            </div>

            {/* Gold */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-amber-500/30 text-center relative overflow-hidden shadow-lg shadow-amber-500/5">
              <div className="w-12 h-12 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                AU
              </div>
              <h4 className="text-base font-bold text-white mb-1">Gold Executive</h4>
              <div className="text-xs text-amber-400/80 mb-3">Regional Team Lead</div>
              <div className="p-2.5 rounded-lg bg-navy-950 text-xs text-amber-300 font-mono">
                Level 3 + Pool Share
              </div>
            </div>

            {/* Platinum */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-purple-500/30 text-center relative overflow-hidden shadow-lg shadow-purple-500/5">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-brand-purple flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                PT
              </div>
              <h4 className="text-base font-bold text-white mb-1">Platinum Leader</h4>
              <div className="text-xs text-purple-300/80 mb-3">National Ambassador</div>
              <div className="p-2.5 rounded-lg bg-navy-950 text-xs text-purple-300 font-mono">
                Monthly Bonus Pool
              </div>
            </div>

            {/* Diamond */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-navy-900 border border-brand-sky/40 text-center relative overflow-hidden shadow-xl shadow-brand-sky/10">
              <div className="w-12 h-12 rounded-xl bg-brand-sky/20 text-brand-sky flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                DM
              </div>
              <h4 className="text-base font-bold text-white mb-1">Diamond Director</h4>
              <div className="text-xs text-brand-sky mb-3">Global Advisory Seat</div>
              <div className="p-2.5 rounded-lg bg-navy-950 text-xs text-brand-sky font-mono">
                Executive Revenue Share
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/ranks"
              className="inline-flex items-center gap-2 text-sm font-semibold text-amber-400 hover:text-white transition"
            >
              <span>Explore complete qualification requirements and rewards schedule</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE XRV NETWORK */}
      <section className="py-24 bg-navy-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
              Core Advantages
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 mb-3">
              Why Choose the XRV Network Platform?
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Engineered with modern fintech discipline, transparent accounting rules, and tangible asset integration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-brand-blue flex items-center justify-center mb-6">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">Enterprise-Grade Security</h4>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Cryptographic password hashing, secure role-based access management, sanitized database persistence, and robust server-side authentication protection.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-500">
                Zero sensitive credentials saved in plaintext.
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-brand-purple flex items-center justify-center mb-6">
                  <Building2 className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">Tangible Asset Backing</h4>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Unlike purely virtual tokens, our ecosystem directly integrates verified high-potential real estate developments, residential plots, and rental portfolios.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-500">
                Direct syndicate inquiries and listing approvals.
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-brand-emerald flex items-center justify-center mb-6">
                  <Layers className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">Multi-Tier Synergy</h4>
                <p className="text-slate-400 text-sm leading-relaxed">
                  A cohesive environment where your direct affiliates, team progression, daily participation, and property consultations complement one another under a single login.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-500">
                Instant real-time personal dashboard sync.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section className="py-20 bg-navy-900/60 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-sky px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20">
              Got Questions?
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-4 mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-400 text-sm">
              Clear answers regarding our token concept, affiliate systems, and property marketplace.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.id}
                className="group p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition"
              >
                <summary className="flex items-center justify-between font-semibold text-white cursor-pointer list-none">
                  <span className="text-base">{faq.question}</span>
                  <span className="ml-4 text-brand-sky group-open:rotate-180 transition-transform">
                    <ChevronRight className="w-5 h-5 rotate-90 group-open:-rotate-90" />
                  </span>
                </summary>
                <p className="mt-4 text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-sky hover:underline"
            >
              <span>Explore all ecosystem questions and categories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER SUPPORT & CTA SECTION */}
      <section className="py-24 bg-navy-950 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="p-10 sm:p-16 rounded-3xl bg-gradient-to-r from-brand-blue/20 via-brand-purple/20 to-brand-violet/20 border border-brand-sky/30 shadow-2xl relative overflow-hidden text-center">
            <div className="max-w-2xl mx-auto space-y-6">
              <span className="px-4 py-1.5 rounded-full bg-navy-950/80 text-brand-sky text-xs font-bold uppercase tracking-wider border border-brand-sky/20">
                Join the Digital Revolution
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white">
                Ready to Experience XRV NETWORK?
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Register your free demo account today, inspect our real estate marketplace, generate your affiliate code, and preview the full dashboard.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                <Link
                  href="/register"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 shadow-xl transition transform hover:-translate-y-0.5"
                >
                  Create Free Account
                </Link>
                <Link
                  href="/contact"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 transition"
                >
                  Contact Support Desk
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

