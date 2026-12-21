# Security & Production Readiness Checklist

This document summarizes the verified architecture controls and pre-launch checklist for **Sajha Salon** across Phases 1–8.

## Verified Application & Security Controls

### 1. Multi-Tenant Isolation & RBAC
- Every salon record lives under `/salons/{salonId}/...` with strict `salonId` matching enforced in `firestore.rules`.
- Roles (`owner`, `manager`, `receptionist`, `staff`) are validated server-side via Firestore Security Rules (`hasSalonRole(...)`), never solely in client UI.
- `staff` members can only read salon operational items and update status (`checked_in`, `in_progress`, `completed`) on their own assigned appointments.
- Public online booking pages (`/book/:slug`) read only non-PII `/publicSalons/{slug}` catalogs and write strictly `pending` requests to `onlineBookings` with zero public read permissions.
- Subscription lifecycle documents (`/salons/{salonId}/subscriptions/{subId}`) and the append-only SaaS payment ledger (`/subscriptionPayments/{paymentId}`) are strictly writable by verified Platform Admins only.

### 2. Zero-Secret Client & Firestore Boundary
- No API keys, webhook secrets, or Meta tokens are stored in Firestore (`whatsappConfig` enforces strict `hasOnly(...)` allowlisting).
- All WACRM credentials (`WACRM_BASE_URL`, `WACRM_API_KEY`, `WACRM_WEBHOOK_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`) stay strictly inside server-side `process.env`.
- `server.ts` verifies Firebase ID tokens (`RS256` via Google public x509 certs), validates `WACRM_BASE_URL` against SSRF targets, checks Meta webhook verification tokens in constant time, and validates webhook payloads via raw-body HMAC-SHA256 (`crypto.timingSafeEqual`).

### 3. Data Integrity & Auditability
- **Invoices**: Sequential per-salon numbering (`INV-YYYY-0001`) via Firestore transactions; voiding preserves records instead of hard-deleting.
- **Payments**: Both tenant invoice payments (`payments`) and platform SaaS payments (`subscriptionPayments`) are append-only immutable ledgers.
- **Financial Reporting**: Total billed (non-void), Payments collected, and Outstanding balance are calculated and displayed strictly separately.
- **WhatsApp Automation**: Deterministic job IDs prevent duplicate sends; `requireOptIn` defaults to `true`; terminal job statuses (`sent`, `skipped_no_opt_in`, `cancelled`) are immutable and retries are monotonically capped at `5`.
- **Safe CSV Export**: Report CSV downloads neutralize formula injection (`=`, `+`, `-`, `@`, tab, CR) and include a UTF-8 BOM for proper Excel rendering of `NPR (रु)`.
- **No Raw HTML Injection**: React safe bindings are used across all pages; zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval`.

### 4. Nepal Localization
- Currency: `NPR (रु)` across pricing, services, invoices, payments, billing, and reports.
- Timezone: `Asia/Kathmandu` (`UTC+05:45`, no DST) for calendar views, scheduling offsets, date ranges, and audit displays.
- Date format: `DD/MM/YYYY`.
- Phone support: `+977` validation with international compatibility.

## Required External Setup Before Commercial Launch

1. **Configure WACRM Server Secrets**
   - Deploy your centralized `ArnasDon/wacrm` service backed by Meta WhatsApp Business Cloud API.
   - Set `WACRM_BASE_URL`, `WACRM_API_KEY`, `WACRM_WEBHOOK_SECRET`, and `META_WEBHOOK_VERIFY_TOKEN` in your hosting environment secrets (see `.env.example`).
   - Register `<APP_URL>/api/whatsapp/webhook` inside WACRM / Meta Business Manager.
2. **Firebase Authentication & Console Hardening**
   - Enable Email/Password sign-in in Firebase Console if desired alongside Google Sign-In.
   - Add production custom domains to Firebase Auth **Authorized domains**.
   - Enable automated Firestore scheduled backups / Point-in-Time Recovery (PITR) in Google Cloud.
3. **Automated Rules & Integration Testing**
   - Run cross-tenant isolation tests against the Firebase Emulator Suite (`@firebase/rules-unit-testing`) covering `owner`, `manager`, `receptionist`, `staff`, unauthenticated users, and cross-salon ID tampering.
   - Run end-to-end Playwright smoke checks for onboarding, booking conflicts, invoicing, and WhatsApp queue dispatch.
4. **Operational Monitoring**
   - Configure uptime monitoring against `GET /api/health`.
   - Set up log-based alerts for repeated `5xx` responses on `/api/whatsapp/*` or failed webhook signature checks.
