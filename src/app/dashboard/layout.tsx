"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  User,
  Coins,
  Users,
  Share2,
  GitBranch,
  Award,
  Home,
  Headphones,
  Settings,
  LogOut,
  Menu,
  X,
  CreditCard,
  PlusCircle,
  FileText,
  ShieldAlert,
  ArrowRightLeft
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/funds/add", label: "Add Funds", icon: PlusCircle, badge: "Buy/Sell" },
  { href: "/funds/trade", label: "P2P Trade", icon: ArrowRightLeft },
  { href: "/dashboard/orders", label: "Orders History", icon: FileText },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/real-estate", label: "Marketplace", icon: Home },
  { href: "/dashboard/affiliate", label: "Sales Affiliate", icon: Users },
  { href: "/dashboard/support", label: "Support Tickets", icon: Headphones },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then((data) => {
        if (!data?.user) {
          router.push("/login");
        } else {
          setUser(data.user);
        }
      })
      .catch(() => {
        router.push("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0E11] flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mr-3" />
        <span className="text-xs font-mono">Loading workstation...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0E11] flex flex-col md:flex-row text-slate-100 pb-20 md:pb-0">
      {/* Mobile Top Header (390px baseline) */}
      <div className="md:hidden flex items-center justify-between px-4 py-3.5 bg-[#181A20] border-b border-slate-800 sticky top-0 z-30">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center font-black text-black text-sm">
            X
          </div>
          <span className="font-black text-sm tracking-wider text-white">XRV WORKSTATION</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/funds/add"
            className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-[11px] font-bold transition shadow-sm"
          >
            + Add Funds
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-72 bg-[#181A20] border-r border-slate-800 flex flex-col justify-between p-4 transition-transform duration-300 backdrop-blur-xl ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="space-y-5">
          <div className="pt-2">
            <Link href="/" className="flex items-center space-x-2.5 px-2 mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-brand-blue flex items-center justify-center p-0.5 shadow-md">
                <div className="w-full h-full bg-[#0B0E11] rounded-[10px] flex items-center justify-center font-bold text-amber-400 text-sm">
                  X
                </div>
              </div>
              <div>
                <span className="font-black text-base tracking-wider text-white">
                  XRV <span className="text-amber-400">NETWORK</span>
                </span>
                <span className="text-[10px] block text-slate-500 font-mono">FINTECH LEDGER</span>
              </div>
            </Link>

            {/* User Mini Profile */}
            <div className="p-3 rounded-2xl bg-[#0B0E11] border border-slate-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-brand-blue flex items-center justify-center font-bold text-black text-sm shrink-0">
                {user?.fullName?.charAt(0) || "U"}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-white truncate">{user?.fullName}</div>
                <div className="text-[10px] text-amber-400 font-semibold">{user?.role}</div>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? "bg-amber-400 text-black shadow-md shadow-amber-400/20 font-bold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? "text-black" : "text-slate-400"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase bg-amber-500/20 text-amber-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="flex items-center justify-between p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold hover:bg-purple-500/20 transition"
            >
              <span>Admin Governance</span>
              <span className="text-[10px] font-mono">Panel →</span>
            </Link>
          )}

          <div className="px-2 text-[10px] text-slate-500">
            Digital asset prices can change. No profit is promised.
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* Mobile-First Bottom Navigation Bar (390px baseline) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#181A20]/95 backdrop-blur-xl border-t border-slate-800 px-4 py-2 flex items-center justify-around shadow-2xl">
        <Link
          href="/dashboard"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition ${
            pathname === "/dashboard" ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Home</span>
        </Link>

        <Link
          href="/funds/trade"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition ${
            pathname === "/funds/trade" ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Buy / Sell</span>
        </Link>

        <Link
          href="/funds/add"
          className="flex flex-col items-center -mt-4"
        >
          <div className="w-12 h-12 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-lg shadow-amber-400/30 hover:scale-105 transition">
            <PlusCircle className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold text-amber-400 mt-1">Add Funds</span>
        </Link>

        <Link
          href="/dashboard/orders"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition ${
            pathname === "/dashboard/orders" ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Orders</span>
        </Link>

        <Link
          href="/dashboard/profile"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition ${
            pathname === "/dashboard/profile" ? "text-amber-400 font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile</span>
        </Link>
      </div>
    </div>
  );
}
