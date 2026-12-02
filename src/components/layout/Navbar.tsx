"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  ChevronDown, 
  Menu, 
  X, 
  Coins, 
  TrendingUp, 
  Users, 
  Award, 
  Home, 
  LayoutDashboard, 
  LogOut, 
  User as UserIcon,
  Layers,
  Sparkles,
  Sun,
  Moon,
  Languages
} from "lucide-react";

interface UserInfo {
  id: string;
  fullName: string;
  email: string;
  role: string;
  rank: string;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEcosystemOpen, setIsEcosystemOpen] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [lang, setLang] = useState<"en" | "ur">("en");

  useEffect(() => {
    // Hydrate theme respecting saved preference or system preference
    const savedTheme = localStorage.getItem("xrv_theme") as "dark" | "light" | null;
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    const activeTheme = savedTheme || (prefersLight ? "light" : "dark");
    setTheme(activeTheme);
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(activeTheme);

    // Hydrate language / RTL direction
    const savedLang = (localStorage.getItem("xrv_lang") as "en" | "ur" | null) || "en";
    setLang(savedLang);
    document.documentElement.dir = savedLang === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = savedLang;

    // Check if user is logged in
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("xrv_theme", next);
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(next);
  };

  const toggleLanguage = () => {
    const next = lang === "en" ? "ur" : "en";
    setLang(next);
    localStorage.setItem("xrv_lang", next);
    document.documentElement.dir = next === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = next;
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <nav
      aria-label="Primary Top Navigation"
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 pt-[env(safe-area-inset-top,0px)] bg-navy-950/95 backdrop-blur-md border-b border-slate-800/80 shadow-xl py-2.5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-3 group shrink-0">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-blue via-brand-purple to-brand-sky flex items-center justify-center p-0.5 shadow-lg shadow-brand-blue/30 group-hover:shadow-brand-purple/50 transition-all duration-300 shrink-0">
              <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center">
                <span className="font-black text-xl tracking-tighter bg-gradient-to-r from-brand-sky to-brand-purple bg-clip-text text-transparent">
                  X
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-wider text-white flex items-center gap-1.5 whitespace-nowrap">
                XRV <span className="text-brand-sky font-semibold">NETWORK</span>
              </span>
              <span className="text-[10px] font-medium tracking-widest text-slate-400 uppercase -mt-1 hidden sm:block whitespace-nowrap">
                Digital & Real Estate Ecosystem
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden xl:flex items-center space-x-1 shrink-0">
            <Link
              href="/"
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition"
            >
              Home
            </Link>

            {/* Ecosystem Mega-dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsEcosystemOpen(!isEcosystemOpen)}
                onMouseEnter={() => setIsEcosystemOpen(true)}
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition"
              >
                <span>Ecosystem</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {isEcosystemOpen && (
                <div
                  onMouseLeave={() => setIsEcosystemOpen(false)}
                  className="absolute left-0 mt-2 w-72 p-2 rounded-2xl bg-navy-900 border border-slate-700/80 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
                >
                  <Link
                    href="/ecosystem"
                    onClick={() => setIsEcosystemOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800/80 transition group"
                  >
                    <div className="p-2 rounded-lg bg-blue-500/10 text-brand-sky group-hover:bg-brand-blue group-hover:text-white transition">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Full Ecosystem</div>
                      <div className="text-xs text-slate-400">Complete architectural overview</div>
                    </div>
                  </Link>

                  <Link
                    href="/token"
                    onClick={() => setIsEcosystemOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800/80 transition group"
                  >
                    <div className="p-2 rounded-lg bg-purple-500/10 text-brand-purple group-hover:bg-brand-purple group-hover:text-white transition">
                      <Coins className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">XRV Token</div>
                      <div className="text-xs text-slate-400">Utility, metrics & BEP-20 demo</div>
                    </div>
                  </Link>

                  <Link
                    href="/daily-income"
                    onClick={() => setIsEcosystemOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800/80 transition group"
                  >
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Daily Income System</div>
                      <div className="text-xs text-slate-400">Proposed model & methodology</div>
                    </div>
                  </Link>

                  <Link
                    href="/affiliate"
                    onClick={() => setIsEcosystemOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800/80 transition group"
                  >
                    <div className="p-2 rounded-lg bg-blue-500/10 text-brand-blue group-hover:bg-brand-blue group-hover:text-white transition">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Direct Affiliate</div>
                      <div className="text-xs text-slate-400">Referrals, links & rewards</div>
                    </div>
                  </Link>

                  <Link
                    href="/level-income"
                    onClick={() => setIsEcosystemOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800/80 transition group"
                  >
                    <div className="p-2 rounded-lg bg-violet-500/10 text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Level & Profit Sharing</div>
                      <div className="text-xs text-slate-400">Multi-tier network structure</div>
                    </div>
                  </Link>

                  <Link
                    href="/ranks"
                    onClick={() => setIsEcosystemOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800/80 transition group"
                  >
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 group-hover:bg-amber-500 group-hover:text-white transition">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Ranks & Salary</div>
                      <div className="text-xs text-slate-400">Tier requirements & badges</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/real-estate"
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition flex items-center gap-1.5"
            >
              <Home className="w-4 h-4 text-brand-sky" />
              <span>Real Estate</span>
            </Link>

            <Link
              href="/how-it-works"
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition"
            >
              How It Works
            </Link>

            <Link
              href="/roadmap"
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition"
            >
              Roadmap
            </Link>

            <Link
              href="/contact"
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition"
            >
              Support
            </Link>
          </div>

          {/* Right Action buttons */}
          <div className="hidden xl:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={lang === "en" ? "Switch language to Urdu (RTL)" : "Switch language to English (LTR)"}
              className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/40 text-xs font-bold flex items-center justify-center gap-1 transition"
            >
              <Languages className="w-3.5 h-3.5 text-brand-sky" aria-hidden="true" />
              <span>{lang === "en" ? "EN" : "اردو"}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/40 flex items-center justify-center transition"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-brand-blue" aria-hidden="true" />}
            </button>

            {user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                  className="min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-medium text-sm shadow-md shadow-brand-blue/20 hover:opacity-95 transition"
                >
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  <span>{user.role === "ADMIN" ? "Admin Panel" : "User Dashboard"}</span>
                </Link>

                <div className="min-h-[44px] flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs">
                  <UserIcon className="w-3.5 h-3.5 text-brand-sky" aria-hidden="true" />
                  <span className="text-slate-300 font-medium max-w-[100px] truncate">{user.fullName}</span>
                </div>

                <button
                  onClick={handleLogout}
                  aria-label="Logout"
                  title="Logout"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-800/50 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700/40 transition"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="min-h-[44px] flex items-center px-4 py-2 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800/60 rounded-xl transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="min-h-[44px] flex items-center px-4 py-2 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-brand-blue via-brand-purple to-brand-violet hover:opacity-95 shadow-lg shadow-brand-blue/30 transition transform hover:-translate-y-0.5"
                >
                  Join XRV Network
                </Link>
              </div>
            )}
          </div>

          {/* Mobile action bar + menu button */}
          <div className="xl:hidden flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={lang === "en" ? "Switch to Urdu RTL" : "Switch to English LTR"}
              className="min-h-[44px] min-w-[44px] px-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/50 hover:bg-slate-800 text-xs font-bold flex items-center justify-center transition"
            >
              {lang === "en" ? "EN" : "اردو"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="min-h-[44px] min-w-[44px] rounded-xl text-slate-300 hover:text-white bg-slate-800/50 hover:bg-slate-800 flex items-center justify-center transition"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-brand-blue" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              className="min-h-[44px] min-w-[44px] rounded-xl text-slate-300 hover:text-white bg-slate-800/50 hover:bg-slate-800 flex items-center justify-center transition"
            >
              {isOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="xl:hidden max-h-[80dvh] overflow-y-auto px-4 pt-4 pb-24 bg-navy-950/95 border-b border-slate-800 backdrop-blur-2xl space-y-2">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Home
          </Link>
          <Link
            href="/ecosystem"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Ecosystem Overview
          </Link>
          <Link
            href="/token"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            XRV Token
          </Link>
          <Link
            href="/daily-income"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Daily Income System
          </Link>
          <Link
            href="/affiliate"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Direct Affiliate Income
          </Link>
          <Link
            href="/level-income"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Level & Profit Sharing
          </Link>
          <Link
            href="/ranks"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Ranks & Salary Program
          </Link>
          <Link
            href="/real-estate"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Real Estate Marketplace
          </Link>
          <Link
            href="/how-it-works"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            How It Works
          </Link>
          <Link
            href="/roadmap"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Roadmap
          </Link>
          <Link
            href="/contact"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800"
          >
            Customer Support & FAQs
          </Link>

          <div className="pt-4 border-t border-slate-800">
            {user ? (
              <div className="space-y-2">
                <Link
                  href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                  onClick={() => setIsOpen(false)}
                  className="block text-center py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold text-sm"
                >
                  {user.role === "ADMIN" ? "Admin Panel" : "Go to Dashboard"}
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-center py-2 rounded-xl text-red-400 bg-red-500/10 font-medium text-sm"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-center py-2.5 rounded-xl border border-slate-700 text-slate-200 font-medium text-sm"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="text-center py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold text-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

