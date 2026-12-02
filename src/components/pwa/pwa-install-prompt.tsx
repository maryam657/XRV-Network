"use client";

import { useEffect, useState } from "react";
import { Download, Share, RefreshCw, WifiOff, X, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [updateWaiting, setUpdateWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    // 1. Offline / Flaky Network Detection
    setIsOffline(!navigator.onLine);
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // 2. Register Service Worker & Listen for Updates
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          if (registration.waiting) {
            setUpdateWaiting(registration.waiting);
          }
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                setUpdateWaiting(newWorker);
              }
            });
          });
        })
        .catch(() => {
          // Non-blocking in unsupported contexts
        });
    }

    // 3. Detect already-installed standalone mode
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;

    const dismissed = localStorage.getItem("xrv_pwa_prompt_dismissed");

    // 4. Android / Desktop Chromium Install Prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!isStandalone && !dismissed) {
        setShowInstallBanner(true);
      }
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // 5. iOS Safari Detection
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari && !isStandalone && !dismissed) {
      setIsIosSafari(true);
      setShowInstallBanner(true);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setShowInstallBanner(false);
      }
      setDeferredPrompt(null);
    } else if (isIosSafari) {
      setShowIosGuide(!showIosGuide);
    }
  };

  const handleDismiss = () => {
    setShowInstallBanner(false);
    localStorage.setItem("xrv_pwa_prompt_dismissed", "1");
  };

  const handleApplyUpdate = () => {
    if (updateWaiting) {
      updateWaiting.postMessage({ type: "SKIP_WAITING" });
    }
    window.location.reload();
  };

  return (
    <>
      {/* Offline Banner */}
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 inset-x-4 md:left-auto md:right-6 md:max-w-sm z-50 bg-amber-500/95 text-black px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 text-xs font-bold"
        >
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>You are offline. Reconnecting...</span>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[36px] px-3 py-1 rounded-lg bg-black text-white text-xs font-semibold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Service Worker Update Toast */}
      {updateWaiting && (
        <div
          role="alert"
          className="fixed top-20 inset-x-4 md:left-auto md:right-6 md:max-w-sm z-50 bg-navy-900 border border-brand-sky/40 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-brand-sky animate-spin shrink-0" aria-hidden="true" />
            <span>New version of XRV Network available.</span>
          </div>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-brand-blue hover:bg-blue-600 text-white font-bold text-xs shrink-0"
          >
            Refresh
          </button>
        </div>
      )}

      {/* Friendly PWA Install Banner */}
      {showInstallBanner && (
        <div className="fixed bottom-20 md:bottom-5 left-4 right-4 md:right-auto md:left-6 md:max-w-sm z-40 bg-navy-900/95 border border-brand-blue/40 rounded-2xl p-4 shadow-2xl backdrop-blur-lg text-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <div className="space-y-1 text-xs">
                <h4 className="font-bold text-white text-sm">Install XRV App</h4>
                <p className="text-slate-400 leading-snug">
                  Get faster P2P trade execution, offline shell, and home-screen access.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install prompt"
              className="min-h-[44px] min-w-[44px] -mt-2 -me-2 flex items-center justify-center text-slate-400 hover:text-white rounded-xl"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {showIosGuide && (
            <div className="mt-3 p-3 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-300 flex items-center gap-2">
              <Share className="w-4 h-4 text-brand-sky shrink-0" aria-hidden="true" />
              <span>
                In Safari, tap <strong>Share</strong> then choose{" "}
                <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
              </span>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex-1 min-h-[44px] py-2 px-4 rounded-xl bg-brand-blue hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{isIosSafari ? "How to Install on iOS" : "Install XRV Network"}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
