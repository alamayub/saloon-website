# Implementation Progress

## Phase 1 — Foundation and Authentication (Complete)

- **Completed**
  - Project audit, metadata, fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`), Tailwind v4 tokens.
  - Cloud Firestore provisioning + `firebase-blueprint.json` + hardened `firestore.rules` (ESLint-verified & deployed).
  - Google Sign-In authentication (`AuthContext`) with verified email gate and user profile sync.
  - Atomic multi-tenant salon registration (`writeBatch` creating salon, owner member, user membership index, slug reservation, and audit log).
  - 6-step Salon Setup Wizard (`/onboarding`) with skippable optional steps.
  - Public Landing Page (`/`), NPR Pricing Page (`/pricing`), Sign In / Register / Recovery (`/login`, `/register`, `/forgot-password`).
  - Salon Dashboard Overview (`/app`), multi-salon switcher, Salon Profile / Branches / Services / Staff & Roles / Audit Log / Account management (`/app/settings`, `/app/branches`, `/app/services`, `/app/staff`).
  - Platform Admin Console (`/admin`) with real salon list, search/filter, status changes with confirmation modal, subscription plan editor, and global platform settings.
  - Complete project documentation suite in `docs/`.

## Phase 2 — Business Configuration (Complete)

- **Completed**
  - Extended `firebase-blueprint.json` and deployed hardened `firestore.rules` for `branchHolidays`, `serviceCategories`, `branchServices`, `staffSchedules`, and `staffLeaves` (ESLint-verified).
  - Dedicated **Branches** module (`/app/branches`): full create/edit, active/inactive status, primary flag, reusable 7-day weekly operating hours editor, and branch holiday closure manager (`DD/MM/YYYY` display).
  - Dedicated **Services** module (`/app/services`): searchable/filterable service menu, discounted NPR pricing, active/inactive status, branch & staff assignment, custom service category CRUD, and branch-specific price/availability overrides.
  - Dedicated **Staff** module (`/app/staff`): editable staff roster with RBAC protection, weekly shift schedules, daily break windows, branch/service assignments, commission percentage, and leave tracking (`approved` / `pending` / `cancelled`).
  - Re-usable `WeeklyScheduleEditor` component shared across branch hours and staff shift scheduling.

## Phase 3 — Customers, Appointments, Calendar, and Public Online Booking (Complete)

- **Completed**
  - Extended `firebase-blueprint.json` and deployed hardened `firestore.rules` for `customers`, `appointments`, `appointmentHistory`, `onlineBookings`, and non-PII `publicSalons` (ESLint-verified).
  - **Booking Engine (`src/lib/bookingService.ts`)**: `Asia/Kathmandu` wall-clock helpers, multi-service duration & NPR total calculation honoring branch overrides/discounts, availability validation (active branch, holidays, weekly hours, staff leave, staff shift hours, daily breaks, existing appointment overlaps), transaction-backed appointment creation, status history tracking, and public catalog publisher.
  - **Customers CRM (`/app/customers`)**: Searchable directory with `All` / `Returning` / `WhatsApp opt-in` filters, add/edit form (`+977` phone validation, tags, notes, WhatsApp consent), visit/spend stats, appointment history panel, and quick `"Book appointment"` link.
  - **Appointments (`/app/appointments`)**: Multi-service booking form with inline quick-add customer, `"Any available staff"` auto-resolution, conflict/holiday/leave error alerts, role-scoped status workflow (`Confirm`, `Check in`, `Start`, `Complete`, `No show`, `Cancel`) with history viewer, **Online requests** approval queue (auto-creates/links customer and schedules on confirmation), and **Public booking link** publisher.
  - **Calendar (`/app/calendar`)**: Interactive Day, Week, and Month views in `Asia/Kathmandu` time with branch/staff filters and quick status panel.
  - **Public Online Booking (`/book/:slug`)**: Unauthenticated multi-step flow (Branch → Services → Staff → Date & Time → Details → Confirmation) reading only non-PII `/publicSalons/{slug}` and writing strictly `pending` requests to `onlineBookings` (zero public reads, honeypot spam protection).

## Phase 4 — Invoices and Payments (Complete)

- **Completed**
  - Extended `firebase-blueprint.json` and deployed hardened `firestore.rules` for `counters`, `invoices`, and append-only `payments` (ESLint-verified).
  - **Invoicing Engine (`src/lib/invoiceService.ts`)**: Transaction-backed sequential per-salon invoice numbers (`INV-YYYY-0001`), line-item math with NPR discounts and optional VAT/tax (e.g. `0%` or `13% VAT`), atomic partial/full payment recording updating invoice balance, customer `outstandingNpr`, and linked appointment `paymentStatus`, plus audit-preserving void workflow (zero hard deletes).
  - **Invoices & Payments Page (`/app/invoices`)**: Separates **Total billed**, **Payments collected**, and **Outstanding balance** cleanly; supports importing from appointments or standalone line items, Nepal payment methods (`Cash`, `Bank Transfer`, `eSewa`, `Khalti`, `Card`, `Other`) with transaction reference IDs, printable invoice view (`print:hidden` layout), Payments ledger tab, and owner/manager void confirmation modal.
  - **Appointment Link**: Added payment status indicator and direct `"Create invoice"` link inside `/app/appointments`.

## Phase 5 — WhatsApp Infrastructure via WACRM (Complete)

- **Completed**
  - Audited `ArnasDon/wacrm` architecture (`api/v1` scoped API keys, Meta Cloud API, HMAC-SHA256 webhooks) and updated `docs/integrations/whatsapp.md`.
  - Extended `firebase-blueprint.json` and deployed hardened `firestore.rules` for non-secret `whatsappConfig`, `whatsappTemplates`, and append-only `whatsappMessages` (ESLint-verified).
  - Created Express + Vite backend proxy (`server.ts`) with pure-Node Firebase ID token verification, SSRF-guarded `WACRM_BASE_URL` validation, `POST /api/whatsapp/verify`, `POST /api/whatsapp/send-test`, `GET /api/whatsapp/webhook` handshake, and constant-time HMAC-SHA256 `POST /api/whatsapp/webhook` verification.
  - Added server-only placeholders to `.env.example` (`WACRM_BASE_URL`, `WACRM_API_KEY`, `WACRM_WEBHOOK_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`).
  - Built **WhatsApp (WACRM)** page (`/app/whatsapp`) with honest server readiness status, non-secret routing metadata editor, live connection check, test message sender, Meta template registry, append-only delivery log, and setup guide.

## Phase 6 — WhatsApp Automation (Complete)

- **Completed**
  - Extended `firebase-blueprint.json` and deployed hardened `firestore.rules` for `whatsappAutomations` and `whatsappJobs` (ESLint-verified, enforcing immutable terminal states and monotonic retry attempts up to 5).
  - Created **`src/lib/whatsappAutomationService.ts`**: 5 Nepal salon presets (Booking Confirmation, 24h Reminder, 2h Reminder, Invoice Receipt, 24h Post-Visit Follow-up), plain-text `{{variable}}` rendering (`DD/MM/YYYY`, `NPR / रु`), `Asia/Kathmandu` (`UTC+05:45`) schedule calculation, deterministic job IDs for strict idempotency, opt-in gating (`skipped_no_opt_in`), real server-proxy dispatch with zero fake `"sent"` success, and automatic cancellation on cancelled/no-show bookings.
  - Wired non-blocking automation triggers into **`AppointmentsPage`** (create, online confirmation, completion, cancel/no-show) and **`InvoicesPage`** (invoice issued).
  - Added **`Automations`** and **`Scheduled queue`** tabs to `/app/whatsapp` (`WhatsAppAutomationsTab`, `WhatsAppQueueTab`) with one-click preset installation, template linking, opt-in enforcement toggle, status filters, manual dispatch, and job cancellation.

## Phase 7 — SaaS Subscription & Platform Admin Expansion (Complete)

- **Completed**
  - Extended `firebase-blueprint.json` and deployed hardened `firestore.rules` for `/salons/{salonId}/subscriptions/{subId}` (read: owner/manager/admin; write: **platform admin only**) and append-only `/subscriptionPayments/{paymentId}` (immutable ledger; platform admin create only, salon owner/manager read own).
  - Created **`src/lib/subscriptionService.ts`**: `Asia/Kathmandu` trial/renewal lifecycle math, `mapSubscriptionToSalonStatus`, atomic admin subscription upsert, and atomic manual payment recording that extends period end and updates tenant status.
  - Built **Salon Billing & Subscription (`/app/billing`)**: live plan summary, trial/renewal countdown, usage vs limits progress bars (`branches`, `staff`), feature entitlements, NPR plan comparison with monthly/yearly toggle, and verified payment ledger.
  - Expanded **Platform Admin Console (`/admin`)**: separated **Est. active MRR** vs **Collected ledger** KPIs, added **`AdminSubscriptionPanel`** (`Manage billing` drawer for editing lifecycle dates and recording Bank Transfer/eSewa/Khalti/Cash/Card payments), added **`Payments`** tab, usage/expiry columns on **`Salons`**, and feature-flag toggles (`whatsappAutomation`, `advancedReports`, `prioritySupport`, `isActive`) in **`Subscription plans`**.

## Phase 8 — Reports & Production Readiness (Complete)

- **Completed**
  - Created **`src/lib/reportsService.ts`**: Nepal-localized (`Asia/Kathmandu`, `NPR`) date range presets, strictly separated **Total billed (non-void)** vs. **Payments collected** vs. **Outstanding balance**, payment method breakdown, branch performance, appointment status funnel, staff performance with estimated commission calculations, top services attribution, customer retention metrics, WhatsApp automation queue health, and OWASP-safe CSV export (formula-injection neutralization + UTF-8 BOM).
  - Built **Reports & Analytics (`/app/reports`)** replacing the last placeholder route (`PhaseModulePage.tsx` removed), with owner/manager RBAC gating, branch/date filters, accessible CSS bar charts, print layout (`print:hidden`), and CSV export.
  - Authored **`docs/production-readiness.md`** detailing verified multi-tenant, security, data integrity, and Nepal localization controls alongside the commercial pre-launch checklist (WACRM secrets, Auth authorized domains, Emulator rule tests, backups, and health monitoring).

- **Known Limitations / Notes**
  - Email/Password authentication requires enabling the Email/Password provider in Firebase Console if desired beyond Google Sign-In.
  - Live WhatsApp outbound delivery remains honestly gated (`503 WACRM_NOT_CONFIGURED`) until `WACRM_BASE_URL` and `WACRM_API_KEY` are configured in server secrets.
  - Firestore rules should be unit-tested with the Firebase Emulator Suite (`@firebase/rules-unit-testing`) prior to broad commercial rollout.

- **Environment Variables**
  - Firebase web config lives in `firebase-applet-config.json`.
  - Server-only WACRM / Meta placeholders are documented in `.env.example` (`WACRM_BASE_URL`, `WACRM_API_KEY`, `WACRM_WEBHOOK_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`).
