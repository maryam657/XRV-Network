"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WifiOff, RefreshCw, Home, ArrowRightLeft } from "lucide-react";

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-dvh bg-[#060913] text-slate-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-navy-900/90 border border-white/10 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
          <WifiOff className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white">
            {isOnline ? "Connection Restored" : "You Are Currently Offline"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {isOnline
              ? "Your network connection is back online. Tap below to reload live prices, balances, and orders."
              : "Sensitive balances, tokens, and live P2P orders require an active connection and are never cached offline for security."}
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={handleRetry}
            className="w-full min-h-[48px] py-3 px-5 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-blue/25 hover:opacity-95 transition"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Retry Connection</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/"
              className="min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition"
            >
              <Home className="w-4 h-4 text-brand-sky" aria-hidden="true" />
              <span>Home Shell</span>
            </Link>
            <Link
              href="/funds/trade"
              className="min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition"
            >
              <ArrowRightLeft className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Trade Desk</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
