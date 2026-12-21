# Setup Guide

1. Install dependencies: `npm install`
2. Firebase configuration is provided by the platform in `firebase-applet-config.json`.
3. Security rules live in `firestore.rules` and are linted with `npx eslint firestore.rules`.
4. TypeScript verification: `npm run lint` (`tsc --noEmit`).
5. Production build: `npm run build`.

## Optional Authentication Expansion

Google Sign-In is configured automatically. If your salons also need Email/Password sign-in, enable the **Email/Password** provider in the Firebase Console under Authentication → Sign-in method before adding password signup forms.
