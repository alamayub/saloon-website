# Architecture Decisions

1. **Preserve Starter Stack**: Kept React 19 + Vite 8 + TypeScript + Tailwind CSS v4 rather than migrating to Next.js.
2. **Subcollection Tenant Scoping**: Nested all salon-owned entities under `/salons/{salonId}` for airtight parent-gated security rules and zero cross-tenant list leakage.
3. **Google Sign-In First**: Used verified Google Sign-In (`signInWithPopup`) for Phase 1 so authentication works immediately without manual console configuration. Email/Password can be added once enabled in Firebase Console.
4. **No Fake Data**: Upcoming modules (Appointments, Calendar, Customers, Invoices, WhatsApp, Reports) show clean Phase status views rather than fabricated metrics or dead buttons.
5. **Soft Deletes Only**: `delete` is denied on salons, members, branches, services, and audit logs to preserve business and financial history.
