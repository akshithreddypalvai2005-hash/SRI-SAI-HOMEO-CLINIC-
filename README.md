# Sri Sai Homeo Clinic — Web Application

A modern, mobile-first healthcare web application for **Sri Sai Homeo Clinic** (Hastinapuram, Hyderabad), built with React, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, Firebase Authentication, and Cloud Firestore.

## Features

- **Public Pages**:
  - **Home** (`/`): Hero section with clinic logo, quick CTAs (`Book an Appointment`, `Call Now`, `Get Directions`), patient care approach, consultation categories preview, doctor profile card, and Google Maps section.
  - **About Us** (`/about`): Clinic overview, editable doctor profile & placeholder, clinic space gallery, and patient-focused principles.
  - **Our Services** (`/services`): Searchable homeopathic consultation categories (with transparent consultation framing, no guaranteed cure claims) and direct booking links.
  - **Book Appointment** (`/book`): Validated patient booking form with past-date prevention, returning-patient detail memory (`localStorage` — pre-fills previously entered patient details while allowing edits or clearing), clear **Pending Clinic Approval** notice, and automatic WhatsApp booking message generation.
  - **Clinic Timings** (`/timings`): Monday–Sunday morning & evening session schedule, closed-day indicators, and live IST open/closed status.
  - **Contact Us** (`/contact`): Telephone, WhatsApp contact, address, opening hours, contact inquiry form, embedded Google Map, and mobile floating Call & WhatsApp buttons.
- **Secure Admin Dashboard** (`/admin`):
  - Protected via **Firebase Authentication** (no hardcoded credentials in frontend code).
  - Manage appointment requests (Accept / Reject / Notify Patient via WhatsApp) & view appointment history.
  - Edit Monday–Sunday clinic timings and closed days.
  - Edit clinic phone, WhatsApp number, address, Google Maps link, and doctor profile fields.
  - Add, edit, toggle visibility, or remove consultation services.
  - Review incoming patient inquiries from the Contact Us form.

## Tech Stack

- React 18 + Vite + TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- React Router v6
- Firebase v11 (Authentication + Cloud Firestore)

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and populate your Firebase Web App credentials:
   ```bash
   cp .env.example .env
   ```
   Variables required in `.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

3. **Firebase Console Setup**:
   - Enable **Authentication → Sign-in method → Email/Password**.
   - Create an admin user account in **Authentication → Users** for the clinic owner.
   - Enable **Cloud Firestore** and deploy the security rules from `firestore.rules`.

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

## Deployment

### Firebase Hosting / Vercel / Netlify
1. Set all `VITE_FIREBASE_*` environment variables in your hosting provider's dashboard.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Configure SPA rewrite rules so all routes (`/about`, `/services`, `/book`, `/timings`, `/contact`, `/admin`) serve `index.html`.
5. Deploy Firestore rules using Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules
   ```
