"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function getDeviceType(): string {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return "tablet";
  }
  if (
    /Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(
      ua
    )
  ) {
    return "mobile";
  }
  return "desktop";
}

function getBrowserName(): string {
  if (typeof window === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Chrome") && !ua.includes("Edg")) return "Chrome";
  if (ua.includes("Safari") && !ua.includes("Chrome")) return "Safari";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Edg")) return "Edge";
  if (ua.includes("Opera") || ua.includes("OPR")) return "Opera";
  return "Browser";
}

function getOSName(): string {
  if (typeof window === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Win")) return "Windows";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Linux")) return "Linux";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("like Mac")) return "iOS";
  return "OS";
}

export function CrmTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    // Generate or retrieve persistent visitor token
    let visitorToken = localStorage.getItem("xrv_visitor_token");
    if (!visitorToken) {
      visitorToken = "vis_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now().toString(36);
      localStorage.setItem("xrv_visitor_token", visitorToken);
    }

    const currentFullUrl = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");

    // Avoid redundant duplicate hits
    if (lastTrackedPath.current === currentFullUrl) return;
    lastTrackedPath.current = currentFullUrl;

    const utmSource = searchParams?.get("utm_source") || undefined;
    const utmMedium = searchParams?.get("utm_medium") || undefined;
    const utmCampaign = searchParams?.get("utm_campaign") || undefined;

    // Check if user is logged in
    const storedUser = localStorage.getItem("xrv_user");
    let userId: string | undefined = undefined;
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        userId = parsed.id;
      } catch {
        // ignore
      }
    }

    // Privacy safeguard: do not record sensitive query parameters (e.g., token, secret, code)
    const sanitizedPath = pathname;

    fetch("/api/crm/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anonymousToken: visitorToken,
        userId,
        path: sanitizedPath,
        title: typeof document !== "undefined" ? document.title : "",
        referrer: typeof document !== "undefined" ? document.referrer : "",
        deviceType: getDeviceType(),
        browser: getBrowserName(),
        os: getOSName(),
        utmSource,
        utmMedium,
        utmCampaign,
        consentAnalytics: true,
      }),
    }).catch(() => {
      // Non-blocking telemetry
    });
  }, [pathname, searchParams]);

  return null;
}
