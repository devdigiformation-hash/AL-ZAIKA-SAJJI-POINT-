# ALZAIKA SAJJI POINT — Official Web Platform & Operations Suite

Production-ready Next.js App Router + TypeScript + Tailwind CSS + GSAP ScrollTrigger + Prisma + Neon PostgreSQL website and owner operations dashboard for **ALZAIKA SAJJI POINT** (Pakistan, PKR, `Asia/Karachi`).

Website created by [DigiFormation](https://www.digiformation.co.uk) (creator & temporary technical contact routing credit).

---

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript, Turbopack)
- **Styling & Typography**: Tailwind CSS v4, `Barlow Condensed`, `Plus Jakarta Sans`, `Noto Nastaliq Urdu`
- **Scroll Storytelling**: GSAP ScrollTrigger canvas frame-sequence scrubbing (`72` WebP frames per scene, reverse-scroll restoration, poster fallback, mobile frame-stride & memory safeguards, `prefers-reduced-motion` static mode)
- **Database**: Neon Serverless PostgreSQL + Prisma ORM v6 (`prisma/schema.prisma`)
- **Validation & Security**: Zod, bcryptjs password hashing, HS256 HTTP-only JWT cookies (`jose`), rate limiting, honeypot spam protection, immutable audit logging
- **Reporting & Exports**: CSV, Excel (`exceljs`), and PDF (`jspdf`) in PKR & `Asia/Karachi`

---

## Local Setup & Commands

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and supply your PostgreSQL `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and a strong `SESSION_SECRET`.

3. **Generate Prisma client, push schema, and seed initial catalog**:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Run locally**:
   ```bash
   npm run dev
   ```

5. **Run verification checks**:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

---

## Asset Provenance & Placement
See [`docs/ASSET_MANIFEST.md`](docs/ASSET_MANIFEST.md) for full asset mapping across `public/assets/brand/`, `public/assets/frames/`, `public/assets/posters/`, `public/assets/video/`, `public/assets/restaurant/`, and `public/assets/menu/`.

---

## Unresolved Owner Verification Checklist
The site intentionally avoids fabricating unverified business details. Before public commercial launch, the restaurant owner can sign into `/admin` and verify/update:
1. **Verified Street Address, City & Map Coordinates** (`/admin/settings`)
2. **Verified Restaurant Telephone & Email** — replacing DigiFormation's temporary routing (`+92 321 5099156`)
3. **Verified Dining Opening Hours & Total Table Seat Capacity** (`/admin/settings`) to enable automated live slot confirmation
4. **Confirmed Dish Prices & Allergen Matrix** (`/admin/menu`) — uncheck `SAMPLE` once prices are finalized
5. **Upload Remaining Dish Photos** (BBQ & Beverage items currently display an honest pending-upload slot)
6. **Review Editable About Copy & Legal Policies** (`/admin/content`) and mark `Owner Approved`
7. **Rotate Seed Passwords** in production environment variables / `/admin/staff`
