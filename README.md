# Sajha Salon — Multi-Tenant Salon & Spa SaaS Platform

Sajha Salon is a multi-tenant Salon & Spa Management SaaS platform built primarily for the Nepalese market (`NPR / रु`, `Asia/Kathmandu`, `DD/MM/YYYY`, `+977` phone support).

## Current Status

**Phase 1 — Foundation and Authentication (Complete)**

- Public landing page, pricing page, sign-in/register flow (Google Auth), and account recovery guidance.
- Isolated multi-tenant Firestore database architecture with deployed security rules (`firestore.rules`).
- Guided 6-step Salon Setup Wizard (business info, branch setup, initial services, staff roster, optional WhatsApp notice, completion).
- Role-based salon workspace (`owner`, `manager`, `receptionist`, `staff`) with multi-salon switcher.
- Real salon settings management (profile, branches, services, staff roles, append-only audit log, user profile).
- Separated Platform Administration Console (`/admin`) for salon status management, subscription plan configuration, and global platform settings.

## Documentation

- [Architecture](docs/architecture.md)
- [Database Model](docs/database.md)
- [Setup Guide](docs/setup.md)
- [Deployment Notes](docs/deployment.md)
- [Security Architecture](docs/security.md)
- [Architecture Decisions](docs/decisions.md)
- [WhatsApp / WACRM Plan](docs/integrations/whatsapp.md)
- [Implementation Progress](docs/implementation-progress.md)
