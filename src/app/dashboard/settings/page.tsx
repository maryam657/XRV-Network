"use client";

import { useEffect, useState } from "react";
import { Settings, Shield, Bell, Lock, CheckCircle2 } from "lucide-react";

export default function DashboardSettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Account Settings</h1>
        <p className="text-xs text-slate-400 mt-1">Configure security preferences and notification parameters.</p>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-brand-sky" />
              Security Preferences
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-navy-950 border border-slate-800 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded bg-navy-950 text-brand-blue" />
                <span className="text-xs text-slate-300">Enforce session logout after 7 days of inactivity</span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-navy-950 border border-slate-800 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded bg-navy-950 text-brand-blue" />
                <span className="text-xs text-slate-300">Simulate Two-Factor Authentication (2FA) verification</span>
              </label>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-purple-400" />
              Email Notifications
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-navy-950 border border-slate-800 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded bg-navy-950 text-brand-blue" />
                <span className="text-xs text-slate-300">Notify me when a new referral joins using my code</span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-navy-950 border border-slate-800 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded bg-navy-950 text-brand-blue" />
                <span className="text-xs text-slate-300">Receive weekly real estate syndicate bulletins</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-bold text-xs shadow-lg hover:opacity-95 transition flex items-center gap-2"
          >
            {saved ? <CheckCircle2 className="w-4 h-4" /> : null}
            <span>{saved ? "Settings Saved!" : "Save Preferences"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
