import Link from "next/link";
import { ShieldAlert, Mail, MapPin, ExternalLink, Globe, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-navy-950 border-t border-slate-800/80 pt-16 pb-12 relative overflow-hidden">
      {/* Background glow accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-brand-blue/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center p-0.5 shadow-lg shadow-brand-blue/30">
                <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center">
                  <span className="font-black text-lg bg-gradient-to-r from-brand-sky to-brand-purple bg-clip-text text-transparent">
                    X
                  </span>
                </div>
              </div>
              <span className="font-extrabold text-xl tracking-wider text-white">
                XRV <span className="text-brand-sky font-semibold">NETWORK</span>
              </span>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              A forward-looking digital ecosystem combining cryptocurrency utility concepts, multi-tier affiliate rewards, daily participation mechanisms, and premium real estate opportunities.
            </p>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Prototype Notice:</strong> This application is a local development simulation. All balances, tokens, commissions, and property listings are for demonstration purposes only.
              </span>
            </div>
          </div>

          {/* Ecosystem Column */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Ecosystem
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/ecosystem" className="text-slate-400 hover:text-brand-sky transition">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/token" className="text-slate-400 hover:text-brand-sky transition">
                  XRV Token System
                </Link>
              </li>
              <li>
                <Link href="/daily-income" className="text-slate-400 hover:text-brand-sky transition">
                  Daily Income Model
                </Link>
              </li>
              <li>
                <Link href="/affiliate" className="text-slate-400 hover:text-brand-sky transition">
                  Direct Affiliate
                </Link>
              </li>
              <li>
                <Link href="/level-income" className="text-slate-400 hover:text-brand-sky transition">
                  Multi-Level Structure
                </Link>
              </li>
              <li>
                <Link href="/ranks" className="text-slate-400 hover:text-brand-sky transition">
                  Ranks & Rewards
                </Link>
              </li>
            </ul>
          </div>

          {/* Marketplace & Company */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Marketplace & Info
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/real-estate" className="text-slate-400 hover:text-brand-sky transition">
                  Real Estate Listings
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-400 hover:text-brand-sky transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/vision" className="text-slate-400 hover:text-brand-sky transition">
                  Our Vision
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-slate-400 hover:text-brand-sky transition">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/roadmap" className="text-slate-400 hover:text-brand-sky transition">
                  Strategic Roadmap
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-slate-400 hover:text-brand-sky transition">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Legal & Support
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-brand-sky transition">
                  Customer Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-400 hover:text-brand-sky transition">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-slate-400 hover:text-brand-sky transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/risk-disclosure" className="text-slate-400 hover:text-brand-sky transition">
                  Financial Risk Disclosure
                </Link>
              </li>
              <li className="pt-2 text-xs text-slate-500 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <span>Global Digital Platform</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800/60 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} XRV NETWORK. All rights reserved. Built for local demonstration.</p>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1 text-brand-emerald">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Local Development Environment Active
            </span>
            <Link href="/risk-disclosure" className="text-slate-400 hover:underline">
              Risk Notice
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

