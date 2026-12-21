# Architecture Overview

## Existing Repository & Stack

The workspace starter runs **React 19 + Vite 8 + TypeScript + Tailwind CSS v4** with Express available for backend API routes when server-side integrations are added (Phase 5+).

- **Frontend**: React 19, TypeScript, React Router DOM, Tailwind CSS v4, Lucide icons, Zod validation.
- **Database & Auth**: Firebase Authentication (Google Sign-In popup) + Cloud Firestore (`ai-studio-10030813-bdda-4eb7-9b0a-a83694043012`) with strict tenant-isolated Security Rules.
- **Future Backend Layer (Phase 5+)**: Express (`server.ts`) for WACRM API proxy, Meta WhatsApp webhooks, signature verification, and scheduled automation workers.

## Multi-Tenant Isolation Model

Every salon-owned entity lives beneath `/salons/{salonId}/`:

- `/salons/{salonId}` — Core tenant metadata
- `/salons/{salonId}/members/{memberId}` — Active/invited staff & RBAC roles
- `/salons/{salonId}/branches/{branchId}` — Branch locations
- `/salons/{salonId}/services/{serviceId}` — Salon service catalog
- `/salons/{salonId}/auditLogs/{logId}` — Append-only audit events

User authorization queries `/userMemberships/{uid}/salons` to discover authorized salons without ever granting non-admin `list` access to `/salons`.

Platform administration lives under `/admin` and requires verified platform admin identity checked directly inside Firestore security rules (`email_verified == true` and allowlisted email or `/platformAdmins/{uid}`).
