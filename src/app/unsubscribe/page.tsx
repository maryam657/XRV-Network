"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MailX, CheckCircle2, RefreshCw, AlertCircle, Home } from "lucide-react";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token");

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{
    success?: boolean;
    error?: string;
    email?: string;
    isUnsubscribed?: boolean;
  }>({});

  useEffect(() => {
    if (!token) {
      setStatus({ error: "Missing unsubscribe token." });
      setLoading(false);
      return;
    }

    fetch(`/api/crm/unsubscribe?token=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setStatus({
            success: true,
            email: json.email,
            isUnsubscribed: json.isUnsubscribed,
          });
        } else {
          setStatus({ error: json.error || "Invalid unsubscribe link." });
        }
      })
      .catch(() => setStatus({ error: "Unable to process request right now." }))
      .finally(() => setLoading(false));
  }, [token]);

  const handleToggleSubscription = async (resubscribe: boolean) => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/crm/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, resubscribe }),
      });
      const json = await res.json();
      if (json.success) {
        setStatus({
          success: true,
          email: json.email,
          isUnsubscribed: json.isUnsubscribed,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#060913] text-slate-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-navy-900/90 border border-white/10 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
        {loading ? (
          <div className="py-8 flex flex-col items-center gap-3">
            <RefreshCw className="w-8 h-8 text-brand-sky animate-spin" />
            <p className="text-xs text-slate-400">Updating email preferences...</p>
          </div>
        ) : status.error ? (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h1 className="text-lg font-bold text-white">Unsubscribe Link Invalid</h1>
            <p className="text-xs text-slate-400">{status.error}</p>
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition"
            >
              <Home className="w-4 h-4" /> Return to XRV Network
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto border ${
                status.isUnsubscribed
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                  : "bg-blue-500/15 border-blue-500/30 text-blue-400"
              }`}
            >
              {status.isUnsubscribed ? (
                <MailX className="w-7 h-7" />
              ) : (
                <CheckCircle2 className="w-7 h-7" />
              )}
            </div>

            <h1 className="text-xl font-bold text-white">
              {status.isUnsubscribed ? "You Have Unsubscribed" : "Marketing Emails Enabled"}
            </h1>

            <p className="text-xs text-slate-400 leading-relaxed">
              {status.isUnsubscribed ? (
                <>
                  Account <strong className="text-white font-mono">{status.email}</strong> has been removed from all XRV Network promotional and marketing emails. You will still receive essential security alerts.
                </>
              ) : (
                <>
                  Account <strong className="text-white font-mono">{status.email}</strong> is opted back in to receive XRV Network product announcements and promotional updates.
                </>
              )}
            </p>

            <div className="pt-2 space-y-2.5">
              {status.isUnsubscribed ? (
                <button
                  type="button"
                  onClick={() => handleToggleSubscription(true)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-semibold text-slate-200 transition"
                >
                  Changed your mind? Re-subscribe
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleToggleSubscription(false)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-semibold text-rose-300 transition"
                >
                  Unsubscribe Again
                </button>
              )}

              <Link
                href="/"
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-600 text-xs font-bold text-white transition"
              >
                <Home className="w-4 h-4" /> Go to XRV Network
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#060913] flex items-center justify-center text-slate-400 text-xs">
          Loading preferences...
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}
