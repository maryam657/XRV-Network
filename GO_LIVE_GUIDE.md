# XRV Network — Live Internet Launch & Production Guide

Follow this checklist step by step to publish **XRV Network** live on the internet with working **Sign-In / 2FA / Password Reset**, **Live Email Delivery**, and **Official Bank / Easypaisa / JazzCash Details**.

---

## 1. Choose Your Hosting & Domain

### Option A — Ubuntu VPS (Hostinger / DigitalOcean / Contabo) — Easiest with Current Setup
Works directly with SQLite or PostgreSQL, persistent Node.js server, and full control:
1. Point your domain (`yourdomain.com`) `A` record to your VPS IP.
2. Install Node.js 20+, PM2, and Nginx with free SSL (`certbot --nginx -d yourdomain.com`).
3. Upload the project, copy `.env.example` to `.env`, and run:
   ```bash
   npm install
   npx prisma db push
   npm run build
   pm2 start npm --name "xrv-network" -- start
   ```
4. Verify live health: `https://yourdomain.com/api/health` → `{"status":"ok","database":"connected"}`.

### Option B — Vercel + Neon / Supabase PostgreSQL (Serverless Cloud)
1. Create a free PostgreSQL database at [Neon](https://neon.tech) or [Supabase](https://supabase.com).
2. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
3. Push the repo to GitHub, import into Vercel, add all environment variables from `.env.example`, and attach your domain (SSL is automatic).

---

## 2. Configure Live Production `.env` (Mandatory Security)

Copy `.env.example` to `.env` on your server and set these critical values:

```env
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
ALLOW_DEMO_LOGIN="false"
JWT_SECRET="<64-char random hex>"
JWT_REFRESH_SECRET="<different 64-char random hex>"
```

Generate strong secrets in one command:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Important:** Setting `ALLOW_DEMO_LOGIN="false"` locks off the demo login endpoint and removes all local 2FA bypasses.

---

## 3. Set Up Real Live Email Delivery (Welcome, Password Reset, Receipts, Admin OTP & CRM)

XRV Network supports **3 live email transports** out of the box (never send bulk mail from a personal `@gmail.com` address — use your domain email like `support@yourdomain.com`):

### A. Standard SMTP (Hostinger Mail, Zoho Mail, cPanel Webmail, Brevo SMTP)
```env
EMAIL_PROVIDER="smtp"
EMAIL_FROM_NAME="XRV Network"
EMAIL_FROM_ADDRESS="support@yourdomain.com"
EMAIL_REPLY_TO="support@yourdomain.com"
SMTP_HOST="smtp.hostinger.com"
SMTP_PORT="465"
SMTP_SECURE="true"
SMTP_USER="support@yourdomain.com"
SMTP_PASS="YOUR_MAILBOX_PASSWORD"
```

### B. Brevo API (Recommended for CRM + Transactional)
```env
EMAIL_PROVIDER="brevo"
EMAIL_FROM_NAME="XRV Network"
EMAIL_FROM_ADDRESS="support@yourdomain.com"
BREVO_API_KEY="xkeysib-..."
```

### C. Resend API (Fastest Developer Setup)
```env
EMAIL_PROVIDER="resend"
EMAIL_FROM_NAME="XRV Network"
EMAIL_FROM_ADDRESS="support@yourdomain.com"
RESEND_API_KEY="re_..."
```

### DNS Records for Inbox Delivery (So Emails Don't Go to Spam)
In your domain DNS settings, add the **SPF**, **DKIM**, and **DMARC** records provided by your mail provider. Then open **Admin Panel → Settings → Email Delivery Tester** and click **Send Live Test Email** to confirm delivery to your Gmail inbox!

---

## 4. Sign-In, Password Reset & Admin 2FA Process

- **User Sign-Up (`/register`)**: Validates email + 8-char password, hashes with `bcrypt` (cost 12), creates double-entry USDT wallet accounts, and automatically sends a **Welcome Email**.
- **User Sign-In (`/login`)**: Accepts **Email or Phone + Password**, blocks suspended/banned users, supports optional Google Authenticator TOTP 2FA, and issues `HttpOnly` + `Secure` (on HTTPS) cookies.
- **Forgot & Reset Password (`/forgot-password` → `/reset-password`)**: Generates a 30-minute one-time SHA-256 hashed reset token, emails a live reset link, and securely updates the user's password.
- **Admin Login (`/admin/login`)**: No passwords are exposed in the frontend. Requires Admin Email + Password + mandatory **2FA** (Google Authenticator TOTP if enrolled, or automatic **6-digit Email OTP** sent to the admin's verified inbox).

---

## 5. Update Official Bank, Easypaisa, JazzCash & Card Details

Never leave placeholder numbers on a live site:
1. Sign in to **Admin Panel → Settings (`/admin/settings`)**.
2. Scroll to **Official Receiving Bank, Easypaisa, JazzCash & Card Details**.
3. Enter your real **Bank Name, Account Title, IBAN/Account Number, Branch**, **Easypaisa Name & Number**, **JazzCash Name & Number**, and toggle active payment rails.
4. Click **Save Official Bank Details**.
5. Every user visiting `/funds/trade` or `/funds/orders/[id]` immediately sees your official receiving details, and every edit is recorded in the immutable Admin Audit Log.

---

## 6. Final Pre-Launch Check
Open **`/admin/settings`** and verify all **5 / 5 Internet Launch Readiness** indicators are green:
1. Live HTTPS Domain Configured
2. Live Email Delivery Connected & Tested
3. Official Bank, Easypaisa & JazzCash Updated
4. Production JWT Secrets Rotated
5. Demo Login & Testnet Bypass Disabled
