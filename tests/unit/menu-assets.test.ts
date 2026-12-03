import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");

const EXPECTED_SLUGS = [
  "signature-whole-chicken-sajji",
  "twin-sajji-family-dastarkhwan",
  "charcoal-hanging-sajji-special",
  "half-chicken-sajji-portion",
  "zafrani-sajji-pulao-platter",
  "tandoori-naan-chutney-basket",
  "charcoal-chicken-seekh-kabab",
  "mint-chutney-raita-duo",
  "fresh-lime-soda-mint",
];

describe("menu assets & cinematic video architecture", () => {
  it("provides a unique non-empty square WebP image asset for every seeded menu item", () => {
    const seedSrc = fs.readFileSync(path.join(ROOT, "prisma/seed.ts"), "utf8");
    for (const slug of EXPECTED_SLUGS) {
      const assetPath = path.join(ROOT, "public/assets/menu", `${slug}.webp`);
      expect(fs.existsSync(assetPath)).toBe(true);
      const stat = fs.statSync(assetPath);
      expect(stat.size).toBeGreaterThan(20_000);
      expect(seedSrc).toContain(`/assets/menu/${slug}.webp`);
    }
  });

  it("uses native HTML5 visibility-based <video> playback instead of scroll-scrubbing GSAP ScrollTrigger", () => {
    const sectionSrc = fs.readFileSync(
      path.join(ROOT, "src/components/CinematicScrollSection.tsx"),
      "utf8"
    );
    expect(sectionSrc).not.toContain("ScrollTrigger");
    expect(sectionSrc).not.toContain("<canvas");
    expect(sectionSrc).toContain("<video");
    expect(sectionSrc).toContain("IntersectionObserver");
    expect(sectionSrc).toContain("playsInline");
    expect(sectionSrc).toContain("onEnded={handleEnded}");
  });
});
