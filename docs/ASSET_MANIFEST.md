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
  - `scene-1.mp4`, `scene-2.mp4`, `scene-3.mp4` — silent (`-an`), 1280×720 H.264 (`+faststart`) web fallback clips.
- **`public/assets/restaurant/`**:
  - Six verified 1080p stills extracted from the supplied clips (`exterior-facade`, `entrance-interior-glow`, `hanging-sajji-skewers`, `chef-basting-charcoal`, `family-dining-feast`, `twin-sajji-platters`).
- **`public/assets/menu/`**:
  - Nine distinct 1080×1080 WebP culinary photographs (`1:1` square ratio, dark studio-balanced lighting) mapped 1:1 to every database `MenuItem` slug:
    - `signature-whole-chicken-sajji.webp` (Generated studio photography)
    - `twin-sajji-family-dastarkhwan.webp` (Owner Scene 3 1080p family feast framing — two whole Sajjis, pulao platter, green chutney, raita & naan basket)
    - `charcoal-hanging-sajji-special.webp` (Generated studio photography)
    - `half-chicken-sajji-portion.webp` (Pexels `#36895285` — Charcoal-roasted half chicken portion & lime on dark board)
    - `zafrani-sajji-pulao-platter.webp` (Pexels `#9738983` — Fragrant golden seasoned basmati rice platter)
    - `tandoori-naan-chutney-basket.webp` (Pexels `#28674556` — Blistered tandoori naan & paratha wicker basket)
    - `charcoal-chicken-seekh-kabab.webp` (Generated studio photography — 4 charcoal chicken seekh skewers)
    - `mint-chutney-raita-duo.webp` (Pexels `#37845143` — Fresh green coriander-mint chutney, chilled dahi raita & sliced onion-tomato salad)
    - `fresh-lime-soda-mint.webp` (Pexels `#36268523` — Chilled sparkling mint lime cooler over dark slate)
