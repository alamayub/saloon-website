# Security Architecture

- **Tenant Isolation**: Every salon resource lives under `/salons/{salonId}` and requires active membership in `/salons/{salonId}/members/{uid}` or verified platform admin status.
- **Atomic Onboarding**: Creating a salon document requires simultaneously creating its owner membership, user membership index, and booking slug reservation via `existsAfter` / `getAfter` in `firestore.rules`.
- **RBAC Integrity**: Salon owners cannot alter `ownerId`, `status`, `planId`, `slug`, or `createdAt`. Managers cannot promote themselves or modify owner accounts.
- **PII Isolation**: User profiles (`/users/{uid}`) are readable only by the owner or verified platform admin.
- **Email Verification Gate**: Write operations and platform admin checks require `request.auth.token.email_verified == true`.
- **Input Validation**: Client forms validate with Zod matching `firebase-blueprint.json` limits; Firestore rules independently enforce key allowlists, types, string lengths, and server timestamps (`request.time`).
- **Audit Logging**: `/salons/{salonId}/auditLogs` is append-only (`update` and `delete` denied).

See `security_spec.md` for the full list of adversarial payload test cases.
