# Deployment Notes

- Build frontend bundle with `npm run build` (outputs static assets to `dist/`).
- Deploy updated Firestore security rules before releasing frontend schema changes.
- In Phase 5+, deploy the Express backend (`server.ts`) and dedicated WACRM container separately with HTTPS webhooks and server-only environment secrets.
