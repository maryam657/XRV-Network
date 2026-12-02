"use client";

import { useEffect, useState } from "react";
import { User, Mail, ShieldCheck, Award, Phone, Globe, Calendar, CheckCircle2 } from "lucide-react";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      });
  }, []);

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Profile & Verification</h1>
        <p className="text-xs text-slate-400 mt-1">Review your verified account parameters, KYC status, and personal details.</p>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-slate-800">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center font-black text-3xl text-white shadow-xl">
            {user?.fullName?.charAt(0) || "U"}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">{user?.fullName}</h2>
            <p className="text-xs text-slate-400">{user?.email}</p>
            <div className="flex items-center gap-2 pt-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-brand-sky border border-blue-500/20">
                {user?.rank}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                KYC {user?.kycStatus || "PENDING"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800/80 space-y-1">
            <span className="text-xs text-slate-400">Account System ID</span>
            <div className="font-mono text-white text-xs">{user?.id}</div>
          </div>
          <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800/80 space-y-1">
            <span className="text-xs text-slate-400">Referral Code</span>
            <div className="font-mono text-brand-sky font-bold text-sm">{user?.referralCode}</div>
          </div>
          <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800/80 space-y-1">
            <span className="text-xs text-slate-400">Country of Residence</span>
            <div className="text-white text-sm">{user?.country || "Global Citizen"}</div>
          </div>
          <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800/80 space-y-1">
            <span className="text-xs text-slate-400">Member Since</span>
            <div className="text-white text-sm">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Active Member"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
