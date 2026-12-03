/**
 * Automated Verification Suite: Cross-Device Responsive Layout, PWA & Capacitor Native Setup
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");

function readRel(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

async function runTests() {
  console.log("=================================================");
  console.log("📱 Starting Cross-Device, PWA & Capacitor Suite");
  console.log("=================================================\n");

  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${name}:`, err.message);
    }
  }

  // 1. Responsive CSS & Ergonomics
  await test("Responsive CSS utilities, dvh/svh, safe-area insets, zoom fix, RTL & light mode", async () => {
    const css = readRel("src/app/globals.css");
    assert(css.includes("100dvh"), "Missing 100dvh viewport unit");
    assert(css.includes("100svh"), "Missing 100svh viewport unit");
    assert(css.includes("env(safe-area-inset-top"), "Missing safe-area-inset-top");
    assert(css.includes("env(safe-area-inset-bottom"), "Missing safe-area-inset-bottom");
    assert(css.includes("font-size: 16px !important"), "Missing mobile 16px input anti-zoom rule");
    assert(css.includes("min-height: 44px"), "Missing 44px tap-target rule");
    assert(
      css.includes("overflow-x: clip") || css.includes("overflow-x: hidden"),
      "Missing horizontal overflow prevention"
    );
    assert(css.includes("prefers-reduced-motion"), "Missing prefers-reduced-motion accessibility rule");
    assert(css.includes("html.light"), "Missing light theme CSS overrides");
    assert(css.includes('[dir="rtl"]'), "Missing RTL direction styling");
  });

  // 2. Navigation, Bottom Nav, Theme/RTL Toggles & Binance Multi-Device Desk
  await test("Mobile bottom nav, Navbar theme/RTL toggles & Binance-style multi-device layout", async () => {
    const mobileNav = readRel("src/components/layout/MobileBottomNav.tsx");
    assert(mobileNav.includes("md:hidden"), "MobileBottomNav must hide on tablet/desktop");
    assert(mobileNav.includes("/funds/trade"), "MobileBottomNav must link to Trade Desk");
    assert(mobileNav.includes("/dashboard/orders"), "MobileBottomNav must link to Orders");
    assert(mobileNav.includes("env(safe-area-inset-bottom"), "MobileBottomNav must respect safe-area");

    const navbar = readRel("src/components/layout/Navbar.tsx");
    assert(navbar.includes("toggleTheme"), "Navbar missing dark/light toggle");
    assert(navbar.includes("toggleLanguage"), "Navbar missing English/Urdu RTL toggle");
    assert(navbar.includes("min-h-[44px]"), "Navbar missing >=44px touch targets");

    const adminLayout = readRel("src/app/admin/layout.tsx");
    assert(adminLayout.includes("Mobile Admin Quick Navigation"), "AdminLayout missing mobile quick-nav");
    assert(adminLayout.includes("min-h-dvh"), "AdminLayout missing min-h-dvh");

    const tradePage = readRel("src/app/funds/trade/page.tsx");
    assert(tradePage.includes('inputMode="decimal"'), "Trade page missing decimal keyboard hint");
    assert(tradePage.includes("md:grid-cols-12"), "Trade page missing 12-col split layout");
    assert(tradePage.includes("rounded-t-3xl sm:rounded-3xl"), "Trade modal must act as bottom sheet on phones");

    const orderPage = readRel("src/app/funds/orders/[id]/page.tsx");
    assert(orderPage.includes("lg:grid-cols-12"), "Order tracking missing desktop split layout");
    assert(orderPage.includes("min-h-[44px]"), "Order tracking CopyBtn must be >=44px");
  });

  // 3. Mobile Stacked Cards on Admin & CRM Tables
  await test("Mobile stacked card views across Admin & CRM data tables", async () => {
    const files = [
      "src/app/admin/orders/page.tsx",
      "src/app/admin/users/page.tsx",
      "src/app/admin/crm/visitors/page.tsx",
      "src/app/admin/crm/traders/page.tsx",
    ];

    for (const file of files) {
      const content = readRel(file);
      assert(content.includes("md:hidden"), `${file} missing md:hidden stacked mobile cards`);
      assert(content.includes("hidden md:block"), `${file} missing hidden md:block desktop table wrapper`);
    }
  });

  // 4. PWA Manifest, Icons, Service Worker Privacy & Offline Page
  await test("PWA manifest, PNG/SVG icons, offline fallback & SW privacy exclusions", async () => {
    const manifest = JSON.parse(readRel("public/manifest.json"));
    assert.strictEqual(manifest.name, "XRV Network — Real Estate & USDT Exchange");
    assert.strictEqual(manifest.display, "standalone");
    assert(Array.isArray(manifest.icons) && manifest.icons.length >= 3, "Manifest needs icons");
    assert(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 2, "Manifest needs shortcuts");

    const requiredIcons = [
      "public/icons/icon-192.png",
      "public/icons/icon-512.png",
      "public/icons/icon-maskable-512.png",
      "public/icons/apple-touch-icon.png",
      "public/icons/icon.svg",
    ];
    for (const iconPath of requiredIcons) {
      assert(fs.existsSync(path.join(ROOT, iconPath)), `Missing generated icon: ${iconPath}`);
      assert(fs.statSync(path.join(ROOT, iconPath)).size > 100, `Empty icon file: ${iconPath}`);
    }

    const sw = readRel("public/sw.js");
    assert(sw.includes('url.pathname.startsWith("/api/")'), "SW must bypass /api/ caching");
    assert(sw.includes('url.pathname.startsWith("/admin")'), "SW must bypass /admin caching");
    assert(sw.includes('url.pathname.includes("kyc")'), "SW must bypass KYC caching");
    assert(sw.includes('caches.match("/offline")'), "SW must serve /offline fallback");

    const offlinePage = readRel("src/app/offline/page.tsx");
    assert(offlinePage.includes("Retry Connection"), "Offline page needs Retry button");

    const rootLayout = readRel("src/app/layout.tsx");
    assert(rootLayout.includes("export const viewport: Viewport"), "RootLayout must export Next 14 Viewport");
    assert(rootLayout.includes('viewportFit: "cover"'), "RootLayout viewport must include viewportFit cover");
    assert(rootLayout.includes("<PwaInstallPrompt />"), "RootLayout must mount PwaInstallPrompt");
    assert(rootLayout.includes("<MobileBottomNav />"), "RootLayout must mount MobileBottomNav");
  });

  // 5. Capacitor Native Config, Bridge, Playwright Config & Legal Compliance Docs
  await test("Capacitor config, native bridge, Playwright profiles & README store compliance", async () => {
    const capConfig = readRel("capacitor.config.ts");
    assert(capConfig.includes('appId: "com.xrvnetwork.app"'), "Missing Capacitor appId");
    assert(capConfig.includes('appName: "XRV Network"'), "Missing Capacitor appName");
    assert(capConfig.includes("SplashScreen"), "Missing SplashScreen config");
    assert(capConfig.includes("StatusBar"), "Missing StatusBar config");

    const bridge = readRel("src/lib/capacitor-bridge.ts");
    assert(bridge.includes("authenticateBiometrics"), "Missing biometric auth bridge");
    assert(bridge.includes("captureDocumentPhoto"), "Missing KYC camera bridge");
    assert(bridge.includes("initCapacitorShell"), "Missing hardware back/deep link initializer");
    assert(!bridge.includes("PRIVATE_KEY"), "Must not reference hardcoded private keys in bridge");

    const pwConfig = readRel("playwright.config.ts");
    assert(pwConfig.includes("iPhone 13"), "Missing iPhone 13 Playwright profile");
    assert(pwConfig.includes("Pixel 7"), "Missing Pixel 7 Playwright profile");
    assert(pwConfig.includes("Tablet Portrait - iPad Mini"), "Missing Tablet Portrait - iPad Mini Playwright profile");
    assert(pwConfig.includes("Tablet Landscape - iPad Pro"), "Missing Tablet Landscape - iPad Pro Playwright profile");
    assert(pwConfig.includes("Desktop Safari WebKit"), "Missing Desktop Safari WebKit profile");

    const readme = readRel("README.md");
    assert(readme.includes("Google Play") && readme.includes("Apple App Store"), "README missing App Store / Play policy warning");
    assert(readme.includes("NOT PRODUCTION-READY"), "README missing production readiness warning");
  });

  // 6. Live Server HTTP Verification across Pages & PWA Assets
  await test("Live HTTP 200 verification on pages and PWA endpoints", async () => {
    const baseUrl = process.env.BASE_URL || "http://localhost:3000";
    const endpoints = [
      "/",
      "/funds/trade",
      "/offline",
      "/manifest.json",
      "/sw.js",
      "/icons/icon-192.png",
      "/icons/icon-512.png",
      "/admin/login",
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.strictEqual(res.status, 200, `Expected HTTP 200 for ${ep}, received ${res.status}`);
    }
  });

  console.log("\n=================================================");
  console.log(`Results: ${passed}/${total} Cross-Device & PWA tests passed.`);
  console.log("=================================================");

  process.exit(passed === total ? 0 : 1);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
