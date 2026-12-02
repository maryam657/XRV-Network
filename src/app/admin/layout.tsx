"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Building2,
  BookOpen,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Award,
  Headphones,
  FileText,
  Settings,
  ShieldAlert,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  Clock,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  BarChart3,
  Globe,
  LineChart,
  Tags,
  UserX,
  Mail,
} from "lucide-react";
import { Permission, getRoleBadgeColor, AdminRole } from "@/lib/rbac";

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  sessionId: string;
  permissions: Permission[];
}

interface NavItem {
  href: string;
  label: string;
  icon: any;
  requiredPermission?: Permission;
  badge?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "EXECUTIVE",
    items: [
      { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard },
      { href: "/admin/audit", label: "Audit Log Explorer", icon: BookOpen, requiredPermission: "VIEW_AUDIT_LOGS" },
      { href: "/admin/audit/reconciliation", label: "Financial Reconciliation", icon: RotateCcw, requiredPermission: "RUN_RECONCILIATION" },
    ],
  },
  {
    title: "USERS & COMPLIANCE",
    items: [
      { href: "/admin/users", label: "User Management", icon: Users, requiredPermission: "VIEW_USERS" },
      { href: "/admin/kyc", label: "KYC Verification Queue", icon: ShieldCheck, requiredPermission: "REVIEW_KYC", badge: "Live" },
    ],
  },
  {
    title: "USER CRM & INTELLIGENCE",
    items: [
      { href: "/admin/crm", label: "CRM Overview", icon: BarChart3, requiredPermission: "CRM_VIEW" },
      { href: "/admin/crm/visitors", label: "Visitors & Presence", icon: Globe, requiredPermission: "CRM_VIEW", badge: "Live" },
      { href: "/admin/crm/traders", label: "Traders Registry", icon: LineChart, requiredPermission: "CRM_VIEW" },
      { href: "/admin/crm/segments", label: "Segments & Tags", icon: Tags, requiredPermission: "CRM_VIEW" },
      { href: "/admin/crm/emails", label: "Send Email & Promo", icon: Mail, requiredPermission: "CRM_VIEW" },
      { href: "/admin/crm/appeals", label: "Restrictions & Appeals", icon: UserX, requiredPermission: "CRM_RESTRICT" },
    ],
  },
  {
    title: "MARKETPLACE & ESCROW",
    items: [
      { href: "/admin/properties", label: "Property Moderation", icon: Building2, requiredPermission: "MODERATE_LISTINGS" },
      { href: "/admin/properties/deals", label: "Deal Escrow & Disputes", icon: FileText, requiredPermission: "RESOLVE_DEALS" },
    ],
  },
  {
    title: "FINANCE & LIQUIDITY",
    items: [
      { href: "/admin/ledger", label: "Ledger Explorer", icon: BookOpen, requiredPermission: "VIEW_LEDGER" },
      { href: "/admin/ledger/adjustments", label: "Maker-Checker Adjustments", icon: Sparkles, requiredPermission: "PROPOSE_ADJUSTMENT" },
      { href: "/admin/deposits", label: "Deposits & DLQ", icon: ArrowDownLeft, requiredPermission: "MANAGE_DEPOSITS" },
      { href: "/admin/withdrawals", label: "Withdrawals & Kill Switches", icon: ArrowUpRight, requiredPermission: "APPROVE_WITHDRAWALS" },
      { href: "/admin/orders", label: "P2P Buy/Sell Desk", icon: TrendingUp, requiredPermission: "MANAGE_ORDERS" },
      { href: "/admin/affiliates", label: "Sales Affiliates (1-Level)", icon: Award, requiredPermission: "MANAGE_AFFILIATES" },
    ],
  },
  {
    title: "OPERATIONS & SYSTEM",
    items: [
      { href: "/admin/support", label: "Support Desk", icon: Headphones, requiredPermission: "MANAGE_SUPPORT" },
      { href: "/admin/announcements", label: "Announcements & FAQs", icon: Bell, requiredPermission: "MANAGE_CONTENT" },
      { href: "/admin/trade-settings", label: "Trade Settings", icon: Settings, requiredPermission: "MANAGE_SETTINGS" },
      { href: "/admin/settings", label: "System & Admin Team", icon: ShieldAlert, requiredPermission: "MANAGE_ADMINS" },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // If on admin login page, render children without sidebar shell
  const isLoginPage = pathname === "/admin/login";

  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(!isLoginPage);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionMinutesLeft, setSessionMinutesLeft] = useState(30);

  useEffect(() => {
    if (isLoginPage) return;

    fetch("/api/admin/auth/me")
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then((data) => {
        if (!data?.admin) {
          router.push("/admin/login");
        } else {
          setAdmin(data.admin);
        }
      })
      .catch(() => {
        router.push("/admin/login");
      })
      .finally(() => setLoading(false));
  }, [pathname, isLoginPage, router]);

  // Session timer ticker
  useEffect(() => {
    if (!admin) return;
    const interval = setInterval(() => {
      setSessionMinutesLeft((prev) => (prev > 1 ? prev - 1 : 1));
    }, 60000);
    return () => clearInterval(interval);
  }, [admin]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B0E] flex flex-col items-center justify-center text-white">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-mono uppercase tracking-widest text-white/50">
          Authenticating Administrative Credentials & RBAC Security...
        </p>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="min-h-dvh bg-[#080B0E] text-white flex flex-col lg:flex-row antialiased">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/80 z-40 lg:hidden backdrop-blur-sm"
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        aria-label="Admin Sidebar Navigation"
        className={`fixed lg:sticky top-0 start-0 h-dvh w-72 bg-[#0E1217] border-e border-white/10 z-50 flex flex-col transition-transform duration-300 pt-[env(safe-area-inset-top,0px)] ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center font-black text-white text-sm shadow-lg shadow-purple-600/30">
              XRV
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-wider text-white">ADMIN PORTAL</span>
              <p className="text-[10px] text-white/40 font-mono">ENTERPRISE RBAC</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-white/5 text-white/60 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Admin Profile Card */}
        <div className="p-4 mx-3 my-3 rounded-2xl bg-[#141920] border border-white/5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white truncate max-w-[130px]">
              {admin.fullName}
            </span>
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${getRoleBadgeColor(
                admin.role
              )}`}
            >
              {admin.role.replace("_", " ")}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-white/40 font-mono">
            <span>Session TTL:</span>
            <span className="text-amber-400 font-bold">{sessionMinutesLeft}m remaining</span>
          </div>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-6 scrollbar-thin">
          {NAV_GROUPS.map((group) => {
            // Filter items based on permissions
            const visibleItems = group.items.filter((item) => {
              if (!item.requiredPermission) return true;
              return admin.permissions.includes(item.requiredPermission);
            });

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title} className="space-y-1">
                <p className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-white/30">
                  {group.title}
                </p>
                {visibleItems.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? "bg-purple-600/20 text-purple-300 border border-purple-500/30 font-semibold"
                          : "text-white/60 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? "text-purple-400" : "text-white/40"}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Sign Out CTA */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-xs font-bold transition-all"
          >
            <LogOut className="w-4 h-4" />
            Terminate Admin Session
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#0E1217]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin navigation drawer"
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search */}
            <div className="hidden sm:flex items-center gap-2 bg-[#141920] border border-white/10 rounded-xl px-3 py-1.5 w-64 text-xs">
              <Search className="w-3.5 h-3.5 text-white/40" />
              <input
                type="text"
                aria-label="Global admin search"
                placeholder="Search user, deal #, txHash..."
                className="bg-transparent text-white focus:outline-none w-full placeholder:text-white/30"
              />
            </div>
          </div>

          {/* Right Header Badges */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-bold">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">TESTNET / MOCK MODE</span>
              <span className="sm:hidden">TESTNET</span>
            </div>

            <Link
              href="/dashboard"
              target="_blank"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs transition-colors"
            >
              Public App ↗
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto space-y-8">{children}</main>

        {/* Mobile Admin Quick Navigation Bar */}
        <nav
          aria-label="Mobile Admin Quick Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0E1217]/95 backdrop-blur-md border-t border-white/10 pb-[env(safe-area-inset-bottom,0px)] grid grid-cols-4"
        >
          <Link
            href="/admin"
            className={`min-h-[56px] min-w-[44px] flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
              pathname === "/admin" ? "text-purple-400" : "text-white/60 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
          <Link
            href="/admin/crm"
            className={`min-h-[56px] min-w-[44px] flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
              pathname?.startsWith("/admin/crm") ? "text-purple-400" : "text-white/60 hover:text-white"
            }`}
          >
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
            <span>User CRM</span>
          </Link>
          <Link
            href="/admin/orders"
            className={`min-h-[56px] min-w-[44px] flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
              pathname?.startsWith("/admin/orders") ? "text-purple-400" : "text-white/60 hover:text-white"
            }`}
          >
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>P2P Orders</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open all admin modules drawer"
            className="min-h-[56px] min-w-[44px] flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-white/60 hover:text-white"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
            <span>All Modules</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
