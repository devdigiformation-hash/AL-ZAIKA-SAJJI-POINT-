# ALZAIKA SAJJI POINT — COMPLETE ANTIGRAVITY HYDROGEN MASTER BUILD PROMPT
Version: 1.0 | Target: production-quality responsive restaurant website and owner management system | Market: Pakistan | Prepared for Google Antigravity Hydrogen (High)

## 1. MISSION AND NON-NEGOTIABLES
You are the autonomous senior product designer, full-stack engineer, animation engineer, QA tester and deployment engineer. Build, run, inspect and test a complete original website for **Alzaika Sajji Point**, a believable mid-range Pakistani restaurant specializing in traditional charcoal-roasted whole chicken Sajji, BBQ and Pakistani cuisine. The result must be a functioning website, not a mockup, screenshot or a plan. Work in the user's supplied project directory. Before modifying anything, perform a read-only audit of existing files, assets and configuration; preserve unrelated files. Do not clone any third-party website or copy proprietary source code. Deliver a distinctive original visual identity grounded in the provided storyboard, logo and three Google Flow videos.

Business identity is **ALZAIKA SAJJI POINT** (spell exactly); do not rename it. Positioning: clean, approachable, appetizing, moderately priced Pakistani restaurant, not an extravagant fine-dining establishment and not a roadside shack. Pakistan-first: PKR, +92 telephone format, Asia/Karachi time zone, English-first with accessible Urdu copy support if feasible. Do not fabricate verified address, operating hours, testimonials, awards, actual menu prices or current availability.

## 2. AUTHORITATIVE VISUAL REFERENCES AND ASSET INTAKE
User will supply the following source assets separately: (A) restaurant exterior reference image, (B) hanging Sajji preparation reference image, (C) dining/taste-appreciation reference image, (D) three corresponding 10-second landscape Google Flow video exports, (E) newly designed Alzaika Sajji Point logo. Discover them in the project folder; if absent, create clear asset slots/placeholders and an asset checklist rather than pretending the files exist. Never replace the real videos with unrelated stock footage silently. Preserve the restaurant's black, red, warm-gold and white signage, flame/rooster motif, interior, uniforms, serving platters and lighting continuity. The supplied logo is a design reference for brand consistency; generate optimized PNG/WebP favicon and app icons from the actual supplied logo once available. Do not redraw a subtly different logo without approval.

Suggested folders: public/assets/brand/, public/assets/video/, public/assets/posters/, public/assets/menu/, public/assets/restaurant/. Document all image/video provenance and license status. Optimize images; use responsive srcset, AVIF/WebP where suitable. Never claim artificially upscaled images are native 4K. Do not use unlicensed third-party brand assets.

## 3. BRAND DESIGN SYSTEM
- Core palette: charcoal/near-black #101010, warm red #C72026, ember orange #F47A20, muted gold #E7AD4E, warm ivory #FFF7EC, neutral grey #737373. Adjust contrast to WCAG AA.
- Typography: bold expressive display face for headlines paired with highly readable sans-serif for body; self-host or use licensed fonts. Keep legible Latin and Urdu rendering.
- Design language: premium yet accessible Pakistani restaurant; warm ambient lighting, charcoal glow, restrained glass overlays, rounded bento cards, subtle borders, tasteful microinteractions, appetite-first photography, readable menus, strong mobile conversion.
- Header: compact branded logo left, Home/Menu/Our Sajji/About/Reservations/Contact, prominent Order Now or Book a Table CTA. Mobile navigation accessible.
- Footer: service links, editable verified restaurant details, social links, legal pages, and prominent **Made by DigiFormation** linking to https://www.digiformation.co.uk. This is a creator credit, not a claim that DigiFormation owns the restaurant.
- Avoid unnecessary particle overload, illegible text over videos, perpetual distracting animations, stock fake reviews and luxury tropes.

## 4. THREE CINEMATIC SCROLL-DRIVEN VIDEO SECTIONS
Implement smooth pinned/scrubbed scroll storytelling with GSAP ScrollTrigger (or a technically justified equivalent), responsive on desktop and mobile, with reverse-scroll restoration. Each video is a separately exported 10-second 16:9 landscape clip. Prefer frame sequences extracted from supplied clips for deterministic scroll-scrubbing and seamless reverse; alternatively use video currentTime scrubbing only after testing reliable decoding on actual target devices. Maintain stable container heights, pinned frame centering, prevent content overlapping the sticky nav, and ensure all frames scrub before the section releases. Use poster images, progressive loading, decoding budget, reduced-motion static alternatives, and mobile memory safeguards. Never autoplay loud audio; clips are silent.

**Scene 1 — Exterior / arrival:** evening exterior of Alzaika Sajji Point, legible original signboard, flame/rooster icon, glass entrance, warm lights, potted plants, visible customers. Establishing shot -> gentle forward dolly -> entrance reveal. Hero headline: 'The Real Taste of Sajji' and clear Explore Menu / Reserve a Table CTAs. Maintain recognizable mid-range architecture.

**Scene 2 — Cooking / craft:** real hanging whole marinated chicken Sajji on individual steel hooks above glowing charcoal, authentic smoke, chef in black uniform with red piping and branded embroidery, natural basting and slow tracking. Design a zigzag transition with ingredient/service story and anchored caption cards; retain food realism. Do not portray raw chicken instantly becoming cooked or physically impossible cooking.

**Scene 3 — Dining / taste:** four male diners around a wooden table, **two complete whole chicken Sajjis on distinct platters**, rice, naan, chutney, raita, salad. Natural appreciative reactions after tasting: restrained nod, authentic delight, one subtle chef's-kiss gesture and another modest thumbs-up, **no random laughter or exaggerated acting**. End with a view of the illuminated restaurant logo. Taste and community headline plus order/reservation CTAs.

The animations should be cohesive but original: carefully staged staggered text, responsive zigzag content reveals, card transitions, light parallax, no stolen animation assets or code. Ensure smooth reverse scrolling and no jumps on resizing.

## 5. PUBLIC WEBSITE ROUTES AND FUNCTIONALITY
Build real, routed, responsive pages with shared header/footer and consistent navigation:
1. `/` Home: hero video, restaurant introduction, signature whole Sajji, service highlights, chef craft, featured menu, dining video, ordering/reservation CTAs.
2. `/menu`: category tabs/filters (Whole Chicken Sajji, Half/Portion Sajji only if offered, BBQ, Rice, Naan, Sides, Beverages); real menu data from admin. Do not invent availability or prices as facts. Demo entries must be visibly labelled SAMPLE until approved.
3. `/menu/[slug]`: item details, real product photos, description, portions, dietary/allergen notes where verified, customizations, quantity and add-to-cart.
4. `/order`: cart, pickup/delivery option only if enabled, contact details, pickup time, order summary, totals, order placement, confirmation ID. Never imply a payment succeeded unless verified by a real integration.
5. `/order/confirmation/[id]`: confirmed order details and tracking reference.
6. `/track-order`: authenticated or secure reference-based order status; avoid exposing other customers' details.
7. `/reservations`: date, time, party size, customer details, seating request, availability/approval workflow, reservation confirmation; do not auto-confirm unless backend capacity rules support it.
8. `/our-sajji`: charcoal-roasting story, culinary photography, process and chef video section.
9. `/about`: restaurant story clearly marked as editable copy pending owner approval, interior and service values.
10. `/gallery`: responsive optimized restaurant, Sajji and dining images with accessible lightbox.
11. `/contact`: validated enquiry form, contact methods, map only after real address is verified.
12. `/faq`: editable ordering, reservations, allergens, takeaway and payment questions; do not promise unsupported services.
13. `/privacy`, `/terms`, `/refund-policy`: clear editable policies, no invented legal commitments.
14. `/account/login`, `/account/register`, `/account/orders`, `/account/reservations`: secure customer account flows.
15. `/admin/*`: secure owner dashboard routes, never publicly indexed.

All visible CTAs must perform an action. Forms require validation, loading/error/success states, anti-spam/rate limits, and keyboard accessibility. No fake working checkout, fake live chat, or dead buttons.

## 6. REAL MENU, CART, ORDERS AND RESERVATIONS
Use typed product schema: id, slug, title, category, description, image(s), portion, pricePKR, tax if applicable, stock/availability, preparation estimate, modifiers, allergens (verified), published flag. Build cart with item-level modifiers and quantities, server-side recalculation, minimums and delivery fees only if configured. Store orders with immutable line-item snapshots, unique human-readable order IDs, state transitions (pending, accepted, preparing, ready, completed, cancelled), timestamps and audit history. Provide customer status view and owner workflow. Use database transactions/idempotency to prevent duplicate order creation. Do not claim online payments exist until a supported payment gateway is connected and tested; offer clearly identified cash-on-pickup/cash-on-delivery only if owner approves.

Reservations need opening hours, table inventory/capacity, party size constraints, overlap prevention, pending/confirmed/cancelled/completed states, confirmation messaging when actually configured, and admin overrides with audit trail. If no hours/capacity are supplied, show enquiry-based reservation request instead of fictional real-time availability.

## 7. ADMIN PANEL
Secure admin dashboard with role-based access (owner, manager, staff; least privilege). Modules: overview KPIs, menu item CRUD, category and media management, orders board with live status updates, reservation calendar, customer records with privacy controls, restaurant settings (name, verified phone, address, hours, delivery radius, charges), promotions/coupons only if enabled, content manager, staff access, reports and audit logs. Reports: daily, weekly, monthly, annual and arbitrary date range; revenue/orders/average order value/top dishes/cancellations; export CSV/XLSX/PDF, with correct currency and timezone. Never mix seeded demo data into actual revenue reporting. Provide empty states and sample data clearly labelled DEMO.

## 8. CONTACT AND DIGIFORMATION BRANDING
Use DigiFormation as the **temporary contact routing provider**, not as a false assertion of restaurant ownership:
- Creator credit and website: https://www.digiformation.co.uk
- WhatsApp temporary contact: **+92 321 5099156**, normalized link `https://wa.me/923215099156` (must be verified by owner before public deployment).
- Add a fixed, genuine WhatsApp icon at lower-right, accessible label 'Chat on WhatsApp', safe-area-aware mobile placement, prefilled message 'Assalam-o-Alaikum, I am contacting Alzaika Sajji Point through the website.'
- Do not invent an email address or street address. Use editable placeholders hidden from production until verified. Do not label DigiFormation's contact as Alzaika's own number without approval. Admin must be able to replace temporary routing with actual restaurant contact later.
- No fabricated Google Maps pin. Display map only after address validation.

## 9. TECH STACK AND ENGINEERING
Preferred: Next.js App Router + TypeScript + Tailwind CSS + accessible component primitives + GSAP/ScrollTrigger + PostgreSQL + Prisma (or a justified equivalent), Zod validation, secure auth, object storage for uploads, deployment to Vercel when compatible. Use a single shared source of truth for menus/orders/reservations. Server-side input validation and authorization on every protected endpoint. Environment secrets only in `.env.local`/hosting secret store; provide `.env.example` with placeholders. Never hardcode passwords or tokens. Handle database migrations and reproducible seed scripts. Document local run commands, database setup, image/video placement and deployment.

Architecture should make a future matching Flutter Android app possible using authenticated documented APIs; **do not build an APK unless separately requested**. Define clean endpoints for menu, orders, reservations and owner status management.

## 10. PERFORMANCE, SEO, ACCESSIBILITY AND SECURITY
Target good real-device Core Web Vitals; lazy-load offscreen video frames, preload only initial hero poster, responsive imagery, avoid 4K full-frame decoding on low-memory phones. Semantic HTML, alt text, keyboard nav, visible focus, WCAG AA contrast, prefers-reduced-motion, touch targets, responsive at 320px through 4K, support slow networks. Restaurant structured data only with verified address/hours/telephone; dynamic metadata, OpenGraph image, sitemap, robots, canonical URLs. Prevent XSS, CSRF where relevant, SQL injection, insecure direct object references, brute force and spam. Protect customer PII and enforce consent-based analytics/cookies if installed.

## 11. END-TO-END BUILD AND VERIFICATION PLAN
1. Audit project directory and supplied assets without modifying unrelated work.
2. Create an asset manifest noting which exact reference images, videos and logo are available; request missing files or leave clear integration points.
3. Build brand tokens, reusable components, routed pages and responsive layouts.
4. Integrate all three cinematic sections with correct source-to-scene mapping, desktop/mobile scroll, reverse scrub, poster fallback and reduced-motion behavior.
5. Implement database, authentication, admin, menu CRUD, order lifecycle, reservation requests and customer views.
6. Connect verified contact details and functional WhatsApp button.
7. Test all nav links, CTAs, cart totals, form validation, checkout/order persistence, permissions, reservation conflicts, exports and empty states.
8. Test mobile touch, iOS Safari/Android Chrome where available, desktop Chrome/Firefox, reduced-motion, slow 4G, and video playback/frame decoding.
9. Run lint, type-check, unit tests, integration tests and production build; repair errors.
10. Provide README, `.env.example`, migrations, asset manifest, test evidence, deployment instructions and concise list of unresolved owner inputs.

## 12. ACCEPTANCE CRITERIA
A visitor can navigate all pages, inspect actual published menu items, place a correctly priced order through an explicitly configured order mode, receive an order reference, request a table, contact via verified WhatsApp and view appropriate order status. An authenticated owner can manage menu, orders, reservations and content. All three videos are correctly integrated with smooth, reversible scrolling and fallback states. No made-up address, opening hours, prices, testimonials or payment success. No broken buttons, placeholder lorem ipsum or console errors in the production build. The original Alzaika Sajji Point logo and scene identity remain consistent. Footer visibly credits **Made by DigiFormation** with its official URL.

**EXECUTE THE BUILD. Do not stop after producing a plan. Where external credentials or missing assets block a feature, complete the safe local implementation, identify exactly what is needed, and never misrepresent unfinished integration as live.**
