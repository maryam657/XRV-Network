# XRV NETWORK – Enterprise Real Estate Marketplace & Financial Platform

A full-stack, enterprise-grade web platform combining a real estate marketplace, an internal double-entry financial ledger (USDT & XRV micro-units), a sales-based single-level affiliate program, P2P Buy/Sell order desks, and a secure, role-based administrative control panel.

> ⚠️ **DISCLAIMER: TESTNET / MOCK MODE ONLY**  
> All cryptocurrencies, transactions, rates, and payments on this local development environment operate on BSC Testnet and mock simulation. Never input production private keys or send real mainnet funds. Legal/licensing review, external smart contract audits, KYC/AML provider integration, and penetration testing are mandatory before production deployment.

---

## 🔐 Enterprise Admin Panel (`/admin`)

The Administrative Control Center is restricted to authorized personnel. Regular users receive a silent `403 Forbidden` response with zero platform metadata disclosure.

### Access URL
- **Admin Gateway**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Direct Admin Console**: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 👥 6 Discrete Administrative Roles (RBAC) & Demo Credentials

| Role | Email | Password | Primary Capabilities |
|---|---|---|---|
| **`SUPER_ADMIN`** | `maryamrafique211@gmail.com` | `DemoPass123!` | Full authority: admin provisioning, emergency kill switches, 2FA force-reset |
| **`ADMIN`** | `admin@xrvnetwork.com` | `AdminSecure2025!` | Operations: user moderation, listing approval, order management, support |
| **`FINANCE_ADMIN`** | `finance@xrvnetwork.com` | `AdminSecure2025!` | Treasury: ledger explorer, maker-checker balance adjustments, withdrawal authorizations |
| **`KYC_REVIEWER`** | `kyc@xrvnetwork.com` | `AdminSecure2025!` | Compliance: document inspection (zoom/rotate), ID and live selfie verification |
| **`LISTING_MODERATOR`** | `listing@xrvnetwork.com` | `AdminSecure2025!` | Real Estate: property verification, image inspection, escrow dispute resolution |
| **`SUPPORT_AGENT`** | `support@xrvnetwork.com` | `AdminSecure2025!` | Customer Care: ticket inbox, canned compliance responses, order assistance |

*(Note: On the [Admin Login Gateway](http://localhost:3000/admin/login), use the 1-Click demo role buttons to auto-populate credentials. When prompted for 2FA, enter demo code `123456` or your authenticator TOTP token).*

---

## 🏛️ Administrative Modules & Routes

1. **Executive Command Center (`/admin`)**  
   - Real-time KPIs (Total users, new users today, active listings, 24h P2P orders, open support tickets).
   - Interactive Recharts volume & user growth analytics.
   - Active circuit breaker alert banner.
   - One-click shortcuts for pending KYC, pending withdrawals, and listings.

2. **User 360 & RBAC Management (`/admin/users` & `/admin/users/[id]`)**  
   - Searchable, filterable directory with balance calculations directly from the double-entry ledger.
   - User 360 Dossier: ledger breakdown (Available, Locked Escrow, Affiliate Payable), KYC, orders, and properties.
   - Actions: Role modifications and emergency 2FA force-resets (audited with required justification reason).

3. **KYC Identity Verification Queue (`/admin/kyc`)**  
   - Review queue for pending applicant submissions.
   - Interactive document inspector: zoom in/out, rotate 90°, and toggle between National ID and live liveness selfie.
   - Every document view is recorded in `KycDocumentAccessLog` for security compliance.
   - Approve / Reject with mandatory justification reason.

4. **Property Listings & Escrow Deals (`/admin/properties` & `/admin/properties/deals`)**  
   - Listing moderation queue: inspect image galleries, property specifications, and toggle "Featured" status.
   - Escrow Deals Desk: monitor buyer-seller escrow state.
   - Dispute resolution: release escrow to seller (closes deal & credits affiliate commission) or refund to buyer (reverses commission).

5. **Double-Entry Financial Ledger (`/admin/ledger` & `/admin/ledger/adjustments`)**  
   - Ledger Explorer: dual-sided transaction entries (CREDIT / DEBIT) in integer minor units (6 decimals).
   - Filter by account type (`USER_AVAILABLE`, `USER_LOCKED_ESCROW`, `PLATFORM_FEES`, `AFFILIATE_PAYABLE`).
   - One-click CSV export of immutable ledger entries.
   - **Maker-Checker Balance Adjustments**: Zero direct DB edits. Admin A (Maker) proposes adjustment; Admin B (Checker) approves. Self-approval is cryptographically blocked.

6. **Deposits & Dead-Letter Queue (`/admin/deposits`)**  
   - BSC Testnet deposit monitor: tracks txHash, confirmations, block height, and status (`DETECTED` → `CONFIRMING` → `CREDITED`).
   - Dead-Letter Queue retry button to force credit stuck blockchain deposits.

7. **Withdrawals & Emergency Kill Switches (`/admin/withdrawals`)**  
   - **3-Tier Approval Queue**:
     - *Tier 1* ($\le 100\text{ USDT}$): Auto-approved.
     - *Tier 2* ($100\text{ to } 5,000\text{ USDT}$): Single administrator verification.
     - *Tier 3* ($> 5,000\text{ USDT}$): Dual Maker-Checker verification (two distinct administrators required).
   - **Global Kill Switches**: Instant circuit breakers to pause all withdrawals, pause deposits, pause P2P trades, or activate maintenance mode. Type-to-confirm modal prevents accidental engagement.

8. **P2P Buy/Sell Desk (`/admin/orders`)**  
   - All client orders with side indicators (BUY green, SELL red) and fiat calculations.
   - Actions: confirm mock fiat payment (credits USDT to buyer), cancel order (unlocks seller USDT), or mark disputed.

9. **Single-Level Sales Affiliate Program (`/admin/affiliates`)**  
   - STRICT COMPLIANCE: Commissions paid strictly on real completed property transactions (sales, rentals, listing fees).
   - Zero commissions on sign-ups or deposits. No multi-level marketing (MLM).
   - Action: approve commission payout or reverse on refunded transactions.

10. **Support Desk & Canned Replies (`/admin/support`)**  
    - Multi-agent ticket resolution inbox with priority tags.
    - Canned response templates (KYC In Progress, Document Re-upload, Escrow Status, Withdrawal Confirmed).

11. **Platform Settings & Team (`/admin/settings`)**  
    - Provision new administrators with discrete RBAC roles.
    - XRV token valuation mechanics (1 XRV = 1.00 USDT with mandatory 24h notice period for scheduled changes).
    - Session security policy (30-minute inactivity timeout, mandatory TOTP 2FA).

12. **Immutable Audit Trail & Solvency Reconciliation (`/admin/audit` & `/admin/audit/reconciliation`)**  
    - Append-only audit log recording every administrative action, operator, IP address, and before/after JSON diffs.
    - Audit log CSV export.
    - **Daily Financial Reconciliation**: Compares total on-chain multi-sig reserves against user ledger liabilities to verify 100% solvency.

---

## 🧪 Automated Test Suite

Run the administrative automated test suite:
```bash
node test/admin-system.test.js
```

### Verified Test Cases:
1. **RBAC Rules**: Confirms `SUPER_ADMIN` can manage team members, while lower roles are restricted, and public users have zero admin access.
2. **Maker-Checker Segregation**: Confirms self-approval of manual adjustments or large withdrawals throws a security violation error.
3. **Emergency Circuit Breaker**: Confirms that engaging the withdrawal kill switch immediately halts all withdrawal operations.
4. **Double-Entry Invariant**: Confirms credits equal debits with BigInt minor units (zero floats).

---

## 🚀 Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Push Prisma schema to SQLite
npx prisma db push

# 3. Seed demo accounts, properties, and trade settings
node prisma/seed.js
node prisma/seed-trade.js
node prisma/seed-admin.js

# 4. Build and start local server
npm run build
npm run start
```
Navigate to [http://localhost:3000](http://localhost:3000) for the public platform and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the enterprise Admin Panel.


---

## 📱 Cross-Device Responsive Architecture

XRV Network is built mobile-first from **360px** up to **1920px+** using a unified Next.js + TypeScript + Tailwind CSS codebase:

| Breakpoint Tier | Widths | Devices | Navigation & Layout |
| :--- | :--- | :--- | :--- |
| **Compact & Standard Phones** | `360px`, `390px`, `430px` | Galaxy S21, iPhone 13/15, Pixel 7 | Single-column stack, fixed Bottom Navigation Bar, stacked card tables, bottom-sheet confirmations |
| **Tablets (Portrait / Landscape)** | `768px`, `834px`, `1024px` | iPad Mini, iPad Air, iPad Pro | 2-column Binance-style P2P split view, collapsible drawer sidebar |
| **Laptops & Large Desktops** | `1280px`, `1440px`, `1920px` | MacBook Pro, FHD/4K Monitors | Persistent sidebar, multi-column analytics, full dense data tables |

### Mobile Ergonomics, Themes & RTL
- **Touch Targets & Anti-Zoom**: All buttons/links satisfy `>= 44x44px` hit areas; mobile inputs enforce `font-size >= 16px` and `inputMode="decimal"` to eliminate iOS Safari auto-zoom.
- **Viewport & Safe Areas**: Uses `100dvh` / `100svh` and `env(safe-area-inset-*)` padding so notches and mobile browser toolbars never cover content.
- **Themes & RTL Urdu Support**: Supports **Dark** and **Light** modes (respecting `prefers-color-scheme`) plus **English (`LTR`)** and **Urdu (`RTL`)** toggling in the header.

---

## ⚡ Progressive Web App (PWA) Installation

1. **Android Chrome / Edge Desktop**: Visit the site and tap the **"Install XRV App"** banner (or browser address-bar install icon) to install as a standalone app.
2. **iOS Safari (iPhone / iPad)**: Open in Safari, tap the **Share** icon (`↑`), and select **"Add to Home Screen"**.
3. **Service Worker Privacy Policy**: `public/sw.js` caches only non-sensitive app shell assets (`/_next/static/*`, `/icons/*`, `/offline`). All `/api/*`, `/admin/*`, `/dashboard/*`, balances, tokens, and KYC endpoints are strictly **Network-First / Bypassed** and are **never cached** offline.

---

## 📲 Native Mobile App Build Guide (Capacitor Android & iOS)

To package the web app into native Android Studio and Xcode projects via [Capacitor](https://capacitorjs.com/):

```bash
# 1. Install Capacitor packages and native plugins
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npm install @capacitor/app @capacitor/status-bar @capacitor/splash-screen @capacitor/keyboard @capacitor/camera @capacitor/preferences

# 2. Initialize native Android & iOS projects (first time only)
npm run cap:add:android
npm run cap:add:ios

# 3. Sync web build & capacitor.config.ts plugins into native shells
npm run cap:sync

# 4. Open in Android Studio or Xcode to run on emulator/device
npm run cap:open:android
npm run cap:open:ios
```

- **Native Bridge (`src/lib/capacitor-bridge.ts`)**: Includes safe wrappers for native Biometrics (Fingerprint / Face ID), Camera capture for KYC verification, Keychain/Keystore encrypted session preferences, Android hardware back button handling, and deep links (`xrvnetwork://`).
- **Automated Device & Responsive Tests**: Run `npm run test:devices` (`node test/device-responsive.test.js`) to validate all responsive layouts, PWA assets, and Capacitor configs.

---

## ⚠️ Mandatory App Store, Legal & Production Disclaimer

> **NOT PRODUCTION-READY — MOCK / TESTNET MODE ONLY**  
> This application is an engineering prototype operating exclusively on **BSC Testnet** and **mock fiat payment simulations**. Do not place real mainnet private keys or API secrets inside client bundles or Capacitor assets.  
> **Google Play & Apple App Store Policies**: Both Google Play (Financial Services / Cryptocurrency Exchanges Policy) and Apple App Store (Guideline 3.1.5 Cryptocurrencies & Guideline 5.1.1 Privacy) strictly regulate wallets, exchanges, and investment platforms. **Formal jurisdictional licensing, certified KYC/AML compliance providers, external security audits, and legal counsel review are mandatory before submitting to any app store or handling real user funds.**
