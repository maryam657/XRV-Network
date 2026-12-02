"use client";

import { useState, useEffect } from "react";
import { Shield, Check, X } from "lucide-react";

export function CookieConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("xrv_cookie_consent");
    if (!consent) {
      setShow(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("xrv_cookie_consent", "ACCEPTED");
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem("xrv_cookie_consent", "DECLINED");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 bg-slate-900 border border-slate-700/80 rounded-xl p-4 shadow-2xl text-slate-200 backdrop-blur-md">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
          <Shield className="w-5 h-5" />
        </div>
        <div className="flex-1 text-xs space-y-1.5">
          <h4 className="font-semibold text-slate-100 text-sm">Privacy & Experience</h4>
          <p className="text-slate-400 leading-relaxed">
            XRV Network uses privacy-first telemetry to measure system traffic, detect fraud, and ensure transaction security. No sensitive payment or keystroke data is ever captured.
          </p>
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={handleAccept}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium text-xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Accept All
            </button>
            <button
              onClick={handleDecline}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium text-xs border border-slate-700 transition-colors"
            >
              <X className="w-3.5 h-3.5" /> Essential Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
