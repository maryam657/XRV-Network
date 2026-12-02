"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, PlusCircle, ArrowUpRight, MapPin, Clock, CheckCircle2 } from "lucide-react";

export default function DashboardRealEstatePage() {
  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Real Estate & Inquiries</h1>
          <p className="text-xs text-slate-400 mt-1">Track your property inquiries, syndicate requests, and submitted marketplace listings.</p>
        </div>
        <Link
          href="/real-estate/submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue text-white text-xs font-bold hover:bg-blue-600 transition shadow-md shadow-brand-blue/20"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Submit Property Listing</span>
        </Link>
      </div>

      {/* Property Inquiries History */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
        <h3 className="text-lg font-bold text-white">My Active Inquiries</h3>
        <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-brand-sky border border-blue-500/20">
              Inquiry Active
            </span>
            <h4 className="text-base font-bold text-white mt-1">Aura Heights Luxury Penthouse</h4>
            <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-brand-sky" />
              <span>Downtown Financial Hub, Dubai</span>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-xs text-emerald-400 font-bold block">Status: Contacted</span>
            <span className="text-[11px] text-slate-500">Virtual tour scheduled with sponsor</span>
          </div>
        </div>
      </div>
    </div>
  );
}
