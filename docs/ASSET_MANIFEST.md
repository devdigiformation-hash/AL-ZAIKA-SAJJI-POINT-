# ALZAIKA SAJJI POINT — Asset Provenance & Optimization Manifest

All visual and video assets deployed in `public/assets/` are derived exclusively from the project owner's supplied brand artwork and three 1080p 24fps 10-second Google Flow source videos. Zero unlicensed third-party stock images or stolen clips are used.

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
  - Five authentic dish & platter crops (`whole-chicken-sajji`, `sajji-platter-rice`, `sajji-pulao-rice`, `charcoal-hanging-sajji`, `tandoori-naan-chutney`).
  - **Pending Owner Dish Photography**: Sample categories without supplied dish photos (`Charcoal BBQ`, `Beverages`) use an honest `"Dish Photo Pending Owner Upload"` visual slot rather than third-party stock imagery.
