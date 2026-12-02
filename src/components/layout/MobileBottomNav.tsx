"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ArrowRightLeft, Clock, Wallet } from "lucide-react";

const MOBILE_NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home, matchExact: true },
  { href: "/funds/trade", label: "Trade", icon: ArrowRightLeft, matchPrefix: "/funds" },
  { href: "/dashboard/orders", label: "Orders", icon: Clock, matchPrefix: "/dashboard/orders" },
  { href: "/dashboard", label: "Wallet", icon: Wallet, matchExact: true },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  // Admin panel renders its own specialized bottom quick-nav
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-navy-950/95 backdrop-blur-xl border-t border-white/10 pb-[env(safe-area-inset-bottom,0px)] px-safe shadow-2xl"
    >
      <div className="grid grid-cols-4 items-center">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchExact
            ? pathname === item.href
            : item.matchPrefix
            ? pathname?.startsWith(item.matchPrefix)
            : pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`min-h-[56px] min-w-[44px] flex flex-col items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? "text-brand-sky"
                  : "text-slate-400 hover:text-slate-200 active:text-white"
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-colors ${
                  isActive ? "bg-brand-blue/20 text-brand-sky" : ""
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
