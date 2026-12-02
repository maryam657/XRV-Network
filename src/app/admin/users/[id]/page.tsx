"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Shield,
  CreditCard,
  Building2,
  TrendingUp,
  Headphones,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileText,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { getRoleBadgeColor } from "@/lib/rbac";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setUser(data.user);
      })
      .catch(() => setError("Failed to load user profile"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-16 flex justify-center items-center text-white/40">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400 mr-2" />
        <span className="text-xs font-mono">Loading User 360 Dossier...</span>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-12 text-center text-white/50 space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-400 mx-auto" />
        <p className="text-sm">{error || "User dossier not found"}</p>
        <Link href="/admin/users" className="text-purple-400 text-xs hover:underline">
          Return to User Directory
        </Link>
      </div>
    );
  }

  const availableUsdt = user.balances?.USER_AVAILABLE?.usdt || 0;
  const lockedUsdt = user.balances?.USER_LOCKED_ESCROW?.usdt || 0;
  const affiliatePayableUsdt = user.balances?.AFFILIATE_PAYABLE?.usdt || 0;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/users"
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{user.fullName}</h1>
            <span
              className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${getRoleBadgeColor(
                user.role
              )}`}
            >
              {user.role.replace("_", " ")}
            </span>
          </div>
          <p className="text-xs text-white/40 font-mono mt-0.5">ID: {user.id}</p>
        </div>
      </div>

      {/* Profile Overview & Balances Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Details Card */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-400" />
            Account Summary
          </h2>

          <div className="space-y-3 text-xs divide-y divide-white/5">
            <div className="pt-2 flex justify-between">
              <span className="text-white/40">Email Address</span>
              <span className="text-white font-mono">{user.email}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-white/40">Phone Number</span>
              <span className="text-white font-mono">{user.phone || "Not provided"}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-white/40">Country / Jurisdiction</span>
              <span className="text-white">{user.country || "Global"}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-white/40">Referral Code</span>
              <span className="text-amber-400 font-mono font-bold">{user.referralCode}</span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-white/40">Referred By</span>
              <span className="text-white">
                {user.referrer ? `${user.referrer.fullName} (${user.referrer.referralCode})` : "Direct Sign-up"}
              </span>
            </div>
            <div className="pt-2 flex justify-between">
              <span className="text-white/40">Registered Date</span>
              <span className="text-white/70 font-mono">
                {new Date(user.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Double-Entry Ledger Balances */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            Double-Entry Ledger Balances
          </h2>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white/5 space-y-1">
              <p className="text-[11px] text-white/40 font-mono">Available Wallet Balance</p>
              <p className="text-2xl font-black text-emerald-400 font-mono">
                ${availableUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-white/5 space-y-1">
                <p className="text-[10px] text-white/40 font-mono">Locked in Escrow</p>
                <p className="text-base font-bold text-amber-400 font-mono">
                  ${lockedUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 space-y-1">
                <p className="text-[10px] text-white/40 font-mono">Affiliate Payable</p>
                <p className="text-base font-bold text-purple-400 font-mono">
                  ${affiliatePayableUsdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* KYC Verification Card */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            KYC Identity Verification
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5">
              <span className="text-xs text-white/50">Verification Status</span>
              <span
                className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full ${
                  user.kycStatus === "APPROVED"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : user.kycStatus === "PENDING"
                    ? "bg-amber-500/20 text-amber-400 animate-pulse"
                    : "bg-white/5 text-white/40"
                }`}
              >
                {user.kycStatus}
              </span>
            </div>

            {user.kycDocumentUrl && (
              <div className="space-y-2 pt-2">
                <p className="text-xs text-white/60">Submitted Verification Documents:</p>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={user.kycDocumentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/30 text-purple-300 text-xs text-center font-semibold block transition-colors"
                  >
                    View ID Document ↗
                  </a>
                  {user.kycSelfieUrl && (
                    <a
                      href={user.kycSelfieUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 text-blue-300 text-xs text-center font-semibold block transition-colors"
                    >
                      View Live Selfie ↗
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Orders and Real Estate Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* P2P Orders */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Recent P2P Buy/Sell Orders ({user.orders?.length || 0})
          </h2>

          {user.orders?.length === 0 ? (
            <p className="text-xs text-white/40 py-8 text-center">No P2P trade orders placed yet.</p>
          ) : (
            <div className="space-y-2">
              {user.orders.map((o: any) => (
                <div
                  key={o.id}
                  className="p-3 rounded-2xl bg-white/5 flex items-center justify-between text-xs"
                >
                  <div>
                    <span
                      className={`font-bold font-mono ${
                        o.side === "BUY" ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {o.side}
                    </span>{" "}
                    <span className="font-mono text-white">
                      {(Number(o.amountUsdtMinor) / 1000000).toFixed(2)} USDT
                    </span>
                    <p className="text-[10px] text-white/40 font-mono mt-0.5">
                      {o.fiatCurrency} {o.fiatAmount} • {o.paymentChannel}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/70">
                    {o.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Real Estate Properties */}
        <div className="p-6 rounded-3xl bg-[#12161C] border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-400" />
            Owned Properties ({user.properties?.length || 0})
          </h2>

          {user.properties?.length === 0 ? (
            <p className="text-xs text-white/40 py-8 text-center">No properties submitted by this user.</p>
          ) : (
            <div className="space-y-2">
              {user.properties.map((p: any) => (
                <div
                  key={p.id}
                  className="p-3 rounded-2xl bg-white/5 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{p.title}</p>
                    <p className="text-[10px] text-white/40 font-mono mt-0.5">
                      {p.locationCity} • ${p.priceDisplay?.toLocaleString()} USDT
                    </p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
