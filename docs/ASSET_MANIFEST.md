# ALZAIKA SAJJI POINT — Asset Provenance & Optimization Manifest

All brand artwork and three 1080p 24fps 10-second Google Flow source videos deployed in `public/assets/` come from the project owner's supplied files, complemented by dedicated 1080×1080 studio menu photography for each product and deal in `public/assets/menu/`.

## 1. Supplied Source Files (Preserved Untouched in Project Root)

| Source Asset | Role | Dimensions / Specs | Status |
|---|---|---|---|
| `WhatsApp Image 2026-12-02 at 7.49.04 PM.jpeg` | Official Alzaika Sajji Point Logo | 1254 × 1254 JPEG | Present & processed |
| `Restaurant_commercial_video_crea…_7e4589c1_1080p.mp4` + `-ezgif-split.zip` | Scene 1: Exterior / Arrival | 1920 × 1080, 24fps, 10.0s | Present & mapped to Scene 1 |
| `Chef_preparing_roasted_chicken_889a630f_1080p.mp4` + `-ezgif-split.zip` | Scene 2: Charcoal Hanging Sajji Craft | 1920 × 1080, 24fps, 10.0s | Present & mapped to Scene 2 |
| `Customers_eating_Sajji_chicken_367b92c5_1080p.mp4` + `-ezgif-split.zip` | Scene 3: Family Dining & Twin Sajjis | 1920 × 1080, 24fps, 10.0s | Present & mapped to Scene 3 |

## 2. Optimized Web Deliverables (`public/assets/`)

- **`public/assets/brand/`**:
  - `logo-master.webp` (1024×1024), `logo-master.png`, `logo-square-512.webp`, `logo-square-256.png`, `og-cover.jpg` (1200×630)
  - `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png` (180×180), `icon-192.png`, `icon-512.png`, and `/public/favicon.ico`
- **`public/assets/frames/scene-{1,2,3}/`**:
  - 72 deterministic WebP frames per scene (`1280×720`, quality 76) for smooth GSAP ScrollTrigger canvas scrubbing and seamless reverse scroll without video keyframe seek lag.
  - Progressive loading via IntersectionObserver; mobile viewport stride-reduction (36 frames) and LRU image budget protect low-memory phones.
- **`public/assets/posters/`**:
  - `scene-1-exterior.{webp,jpg}`, `scene-2-chef-sajji.{webp,jpg}`, `scene-3-dining-feast.{webp,jpg}` (1920×1080). Only Scene 1 hero poster preloads initially.
- **`public/assets/video/`**:
  - `scene-1.mp4`, `scene-2.mp4`, `scene-3.mp4` — silent (`-an`), 1280×720 H.264 (`+faststart`, 24fps, 10.0s) clips derived directly from the owner's 1080p MP4s, driven via IntersectionObserver automatic visibility playback (start from 0s on entry, play at 1x speed, hold final frame at end, pause & reset on exit).
- **`public/assets/restaurant/`**:
  - Six verified 1080p stills extracted from the supplied clips (`exterior-facade`, `entrance-interior-glow`, `hanging-sajji-skewers`, `chef-basting-charcoal`, `family-dining-feast`, `twin-sajji-platters`).
- **`public/assets/menu/`**:
  - Nine cohesive 1080×1080 WebP dark-slate studio photographs (`1:1` square ratio, matte volcanic black stone & dark obsidian studio lighting matching Burger 11's cohesive presentation format) mapped 1:1 to every database `MenuItem` slug:
    - `signature-whole-chicken-sajji.webp` (Dark-slate steel thaal studio render — 1 whole Sajji with lemon & onion rings)
    - `twin-sajji-family-dastarkhwan.webp` (Dark-slate studio family feast — 2 whole Sajjis, saffron pulao platter, naan basket, mint chutney, cumin raita & salad; no diners)
    - `charcoal-hanging-sajji-special.webp` (Dark-slate steel thaal herb-butter basted whole Sajji)
    - `half-chicken-sajji-portion.webp` (Dark-relit charred timber — 1/2 chicken Sajji portion & lime wedges)
    - `zafrani-sajji-pulao-platter.webp` (Dark-slate steel thaal studio render — aromatic golden cumin Sajji Pulao)
    - `tandoori-naan-chutney-basket.webp` (Dark-studio woven basket of blistered tandoori naan)
    - `charcoal-chicken-seekh-kabab.webp` (Dark-slate oval steel tray — 4 charcoal chicken seekh skewers)
    - `mint-chutney-raita-duo.webp` (Dark obsidian tabletop — fresh green mint-coriander chutney, dahi raita edge & onion-tomato salad)
    - `fresh-lime-soda-mint.webp` (Dark charcoal stone — chilled sparkling mint lime cooler)
