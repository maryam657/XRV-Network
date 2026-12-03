import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { CrmTracker } from "@/components/crm/crm-tracker";
import { CookieConsentBanner } from "@/components/crm/cookie-consent-banner";
import { PwaInstallPrompt } from "@/components/pwa/pwa-install-prompt";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060913" },
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
  ],
};

export const metadata: Metadata = {
  title: "XRV NETWORK | Multi-Opportunity Digital & Real Estate Ecosystem",
  description:
    "Explore digital innovation, affiliate networking, token-based participation, and real estate opportunities through one connected ecosystem.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "XRV Network",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh bg-navy-950 text-slate-100 flex flex-col antialiased selection:bg-brand-blue selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-brand-blue focus:text-white focus:font-bold"
        >
          Skip to main content
        </a>
        <Suspense fallback={null}>
          <CrmTracker />
        </Suspense>
        <CookieConsentBanner />
        <PwaInstallPrompt />
        <Navbar />
        <main id="main-content" className="flex-1 pt-20 pb-20 md:pb-0 overflow-x-clip">
          {children}
        </main>
        <MobileBottomNav />
        <Footer />
      </body>
    </html>
  );
}
