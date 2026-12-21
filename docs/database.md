# Database Schema & IR

The live schema intermediate representation is maintained in `firebase-blueprint.json` and strictly enforced by `firestore.rules`.

## Collections (Phase 1)

| Path | Purpose | Read Scope | Write Scope |
| --- | --- | --- | --- |
| `/users/{userId}` | Private user profile (PII) | Owner or Platform Admin | Owner (non-RBAC fields) or Admin |
| `/userMemberships/{userId}/salons/{salonId}` | Authorized salons index | Owner or Platform Admin | Atomic on salon create, Owner/Manager, or Admin |
| `/salonSlugs/{slug}` | Unique booking URL registry | Public `get` only | Atomic on salon create |
| `/salons/{salonId}` | Tenant record | Active salon member or Admin | Owner/Manager (non-status/plan) or Admin (`status`/`planId`) |
| `/salons/{salonId}/members/{memberId}` | Tenant RBAC roster | Active salon member or Admin | Atomic owner create, Owner/Manager (bounded roles) |
| `/salons/{salonId}/branches/{branchId}` | Physical branches & weekly hours | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/branchHolidays/{holidayId}` | Branch closure dates | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/serviceCategories/{categoryId}` | Custom service categories | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/services/{serviceId}` | Service menu (NPR & discounts) | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/branchServices/{overrideId}` | Branch price/availability overrides | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/staffSchedules/{memberId}` | Staff shifts, breaks & commission | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/staffLeaves/{leaveId}` | Staff leave records | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/auditLogs/{logId}` | Append-only logs | Owner/Manager or Admin | Active member create only |
| `/publicSalons/{slug}` | Non-PII public booking catalog | Public `get` only (`list: false`) | Owner/Manager or Admin |
| `/salons/{salonId}/customers/{customerId}` | Tenant CRM customer directory | Active salon member or Admin | Owner/Manager/Receptionist or Admin (zero-init totals) |
| `/salons/{salonId}/appointments/{appointmentId}` | Scheduled & walk-in appointments | Active salon member or Admin | Owner/Manager/Receptionist (staff limited to status on own) |
| `/salons/{salonId}/appointmentHistory/{historyId}` | Append-only status audit trail | Active salon member or Admin | Active member create only |
| `/salons/{salonId}/onlineBookings/{bookingId}` | Public booking requests queue | Owner/Manager/Receptionist or Admin (**no public read**) | Public create strictly `pending` matching `publicSalons/{slug}`; staff status update |
| `/salons/{salonId}/counters/{counterId}` | Sequential invoice number counters | Owner/Manager/Receptionist or Admin | Owner/Manager/Receptionist or Admin |
| `/salons/{salonId}/invoices/{invoiceId}` | NPR invoices, discounts & VAT | Active salon member or Admin | Owner/Manager/Receptionist create/pay; Owner/Manager void |
| `/salons/{salonId}/payments/{paymentId}` | Append-only manual payment ledger | Active salon member or Admin | Owner/Manager/Receptionist create only |
| `/salons/{salonId}/whatsappConfig/{configId}` | Non-secret WhatsApp/WACRM routing metadata | Owner/Manager/Receptionist or Admin | Owner/Manager or Admin (zero secrets allowed) |
| `/salons/{salonId}/whatsappTemplates/{templateId}` | Meta WhatsApp template registry | Active salon member or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/whatsappMessages/{messageId}` | Append-only WhatsApp message log | Owner/Manager/Receptionist or Admin | Owner/Manager/Receptionist create only |
| `/salons/{salonId}/whatsappAutomations/{ruleId}` | WhatsApp automation rules | Owner/Manager/Receptionist or Admin | Owner/Manager or Admin |
| `/salons/{salonId}/whatsappJobs/{jobId}` | Idempotent scheduled automation queue | Owner/Manager/Receptionist or Admin | Owner/Manager/Receptionist create/dispatch/cancel (no delete; terminal states immutable) |
| `/salons/{salonId}/subscriptions/{subId}` | Per-salon SaaS subscription lifecycle | Owner/Manager or Admin | Platform Admin only (zero salon self-upgrade) |
| `/subscriptionPlans/{planId}` | SaaS pricing tiers | Public read | Platform Admin only |
| `/subscriptionPayments/{paymentId}` | Append-only SaaS payment ledger | Owner/Manager (own) or Admin | Platform Admin create only (immutable) |
| `/platformSettings/{settingId}` | Global configuration | Platform Admin only | Platform Admin only |
| `/platformAdmins/{uid}` | Trusted admin list | Owner or Platform Admin | Platform Admin only |

## Upcoming Phase (Phase 8)

- Operational reporting and production readiness checklist
