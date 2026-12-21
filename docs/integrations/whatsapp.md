# WhatsApp Integration Architecture (WACRM)

## Verified `ArnasDon/wacrm` Audit Findings

- `ArnasDon/wacrm` is a self-hostable WhatsApp CRM built on the official **Meta WhatsApp Business Platform (Cloud API)** and **Supabase**.
- Exposes a REST API under **`/api/v1`** authenticated with scoped, revocable SHA-256-hashed API keys (`messages:send`, `messages:read`, `contacts:read`, `contacts:write`, `conversations:read`, `broadcasts:send`, `webhooks:manage`).
- Supports inbound Meta Cloud API webhooks and **HMAC-SHA256 verified** outbound webhooks.

## Implemented Phase 5 Architecture

`Salon SaaS Frontend → Express Backend Proxy (server.ts) → Central WACRM Service (/api/v1) → Meta WhatsApp Cloud API → Salon Customer`

### Server Endpoints (`server.ts`)
- `GET /api/health` — Server liveness check.
- `GET /api/whatsapp/status` — Returns non-secret readiness flags (never exposes tokens or raw keys).
- `POST /api/whatsapp/verify` — Verifies Firebase ID token (`RS256` against Google public x509 certs), checks `WACRM_BASE_URL` (SSRF-guarded), and probes `${WACRM_BASE_URL}/api/v1/conversations?limit=1`.
- `POST /api/whatsapp/send-test` — Verifies Firebase ID token and dispatches test messages through `${WACRM_BASE_URL}/api/v1/messages`.
- `GET /api/whatsapp/webhook` — Constant-time `hub.verify_token` handshake for Meta Cloud API.
- `POST /api/whatsapp/webhook` — Raw-body HMAC-SHA256 verification (`crypto.timingSafeEqual`) against `WACRM_WEBHOOK_SECRET`.

### Security Boundaries
- **Server-only secrets** (`process.env`, listed in `.env.example`): `WACRM_BASE_URL`, `WACRM_API_KEY`, `WACRM_WEBHOOK_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`.
- **Zero secrets in Firestore**: `/salons/{salonId}/whatsappConfig/default` enforces a strict `hasOnly(...)` schema permitting only non-secret routing identifiers (`wabaId`, `phoneNumberId`, `displayPhoneNumber`, `verifiedBusinessName`, `status`).

## Implemented Phase 6 — Automation Queue
- **Collections**: `/salons/{salonId}/whatsappAutomations/{ruleId}` (5 Nepal salon presets) and `/salons/{salonId}/whatsappJobs/{jobId}`.
- **Idempotency**: Each job uses a deterministic document ID (`job_<trigger>_<entityId>`) and `idempotencyKey` (`<trigger>:<entityId>`), preventing duplicate messages if a booking or invoice event runs more than once.
- **Opt-In Enforcement**: Rules default to `requireOptIn: true`; customers without `whatsappOptIn` are recorded with status `skipped_no_opt_in` instead of being queued for outbound delivery.
- **Kathmandu Scheduling**: Reminder offsets (`-1440` min / `-120` min) are calculated relative to `Asia/Kathmandu` (`UTC+05:45`) appointment start times.
- **Cancellations & Terminal Integrity**: Cancelled/no-show appointments automatically cancel pending jobs. Firestore rules enforce immutable terminal statuses (`sent`, `skipped_no_opt_in`, `cancelled`) and monotonic retry attempts capped at `5`.
- **Honest Delivery Status**: Manual dispatch routes through `/api/whatsapp/send-test` and marks jobs `sent` only upon a real HTTP 2xx response from WACRM; otherwise jobs stay `failed` with the real error recorded (e.g., `503 WACRM_NOT_CONFIGURED` until server secrets are set).
