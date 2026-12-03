"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Play, X } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export interface StoryStage {
  badge: string;
  title: string;
  description: string;
  align?: "left" | "right" | "center";
}

interface CinematicScrollSectionProps {
  sceneId: "scene-1" | "scene-2" | "scene-3";
  frameCount: number;
  posterWebp: string;
  videoMp4: string;
  alt: string;
  preloadImmediate?: boolean;
  variant: "hero" | "split-right" | "split-left" | "craft-zigzag" | "dining";
  stages: StoryStage[];
  actions?: React.ReactNode;
  urduHeadline?: string;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;

  const scale = Math.max(canvasWidth / iw, canvasHeight / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (canvasWidth - dw) / 2;
  const dy = (canvasHeight - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function padFrame(n: number): string {
  return String(n).padStart(3, "0");
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CinematicScrollSection({
  sceneId,
  frameCount,
  posterWebp,
  videoMp4,
  alt,
  preloadImmediate = false,
  variant,
  stages,
  actions,
  urduHeadline,
}: CinematicScrollSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameIdxRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);
  const activeStageRef = useRef<number>(0);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const [shouldLoad, setShouldLoad] = useState(preloadImmediate);
  const [activeStage, setActiveStage] = useState(0);
  const [showClipModal, setShowClipModal] = useState(false);

  // Progressive visibility loading
  useEffect(() => {
    if (preloadImmediate || shouldLoad) return;
    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [preloadImmediate, shouldLoad]);

  // Frame preloader with mobile/low-memory stride safeguards and zero per-frame React re-renders
  useEffect(() => {
    if (!shouldLoad || reducedMotion) return;
    let cancelled = false;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const isNarrow = window.innerWidth < 768;
    const lowMem =
      (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
      !!nav.connection?.saveData;
    const stride = isNarrow || lowMem ? 2 : 1;

    const indices: number[] = [];
    for (let i = 1; i <= frameCount; i += stride) {
      indices.push(i);
    }
    if (indices[indices.length - 1] !== frameCount) {
      indices.push(frameCount);
    }

    framesRef.current = new Array(frameCount).fill(null);

    const drawCurrent = (force = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const idx = currentFrameIdxRef.current;
      let resolvedIdx = idx;
      let img = framesRef.current[idx];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < frameCount; offset++) {
          const prev = framesRef.current[idx - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            resolvedIdx = idx - offset;
            break;
          }
          const next = framesRef.current[idx + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            resolvedIdx = idx + offset;
            break;
          }
        }
      }
      if (
        img &&
        img.complete &&
        img.naturalWidth > 0 &&
        (force || lastDrawnFrameRef.current !== resolvedIdx)
      ) {
        drawImageCover(ctx, img, canvas.width, canvas.height);
        lastDrawnFrameRef.current = resolvedIdx;
      }
    };

    const loadSingle = (frameNum: number) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return resolve();
          framesRef.current[frameNum - 1] = img;
          if (
            frameNum === 1 ||
            Math.abs(frameNum - 1 - currentFrameIdxRef.current) <= 2
          ) {
            drawCurrent(true);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = `/assets/frames/${sceneId}/frame-${padFrame(frameNum)}.webp`;
      });

    (async () => {
      await loadSingle(indices[0]);
      const rest = indices.slice(1);
      const batchSize = 6;
      for (let i = 0; i < rest.length && !cancelled; i += batchSize) {
        const batch = rest.slice(i, i + batchSize);
        await Promise.all(batch.map(loadSingle));
      }
    })();

    return () => {
      cancelled = true;
      framesRef.current = [];
      lastDrawnFrameRef.current = -1;
    };
  }, [shouldLoad, reducedMotion, frameCount, sceneId]);

  // Canvas responsive sizing matching the 16:9 box on mobile/portrait or full stage on desktop landscape
  useEffect(() => {
    const canvas = canvasRef.current;
    const stageBox = stageBoxRef.current;
    if (!canvas || !stageBox || reducedMotion) return;

    const resize = () => {
      const rect = stageBox.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      lastDrawnFrameRef.current = -1;
      const ctx = canvas.getContext("2d");
      const img = framesRef.current[currentFrameIdxRef.current];
      if (ctx && img && img.complete && img.naturalWidth > 0) {
        drawImageCover(ctx, img, canvas.width, canvas.height);
        lastDrawnFrameRef.current = currentFrameIdxRef.current;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stageBox);
    return () => ro.disconnect();
  }, [reducedMotion]);

  // GSAP ScrollTrigger scrub + responsive pin (Desktop pinned Hero + Desktop-centered Split; Mobile non-trapping)
  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    const pin = pinRef.current;
    const canvas = canvasRef.current;
    if (!container || !pin || !canvas) return;

    const isHero = variant === "hero";

    const applyProgress = (p: number) => {
      const targetFrame = Math.min(
        frameCount - 1,
        Math.max(0, Math.round(p * (frameCount - 1)))
      );
      currentFrameIdxRef.current = targetFrame;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }

      const stageIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      if (activeStageRef.current !== stageIdx) {
        activeStageRef.current = stageIdx;
        setActiveStage(stageIdx);
      }

      if (lastDrawnFrameRef.current === targetFrame) return;
      const c2d = canvas.getContext("2d");
      if (!c2d) return;

      let resolvedIdx = targetFrame;
      let img = framesRef.current[targetFrame];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let d = 1; d < frameCount; d++) {
          const before = framesRef.current[targetFrame - d];
          if (before && before.complete && before.naturalWidth > 0) {
            img = before;
            resolvedIdx = targetFrame - d;
            break;
          }
          const after = framesRef.current[targetFrame + d];
          if (after && after.complete && after.naturalWidth > 0) {
            img = after;
            resolvedIdx = targetFrame + d;
            break;
          }
        }
      }
      if (
        img &&
        img.complete &&
        img.naturalWidth > 0 &&
        lastDrawnFrameRef.current !== resolvedIdx
      ) {
        drawImageCover(c2d, img, canvas.width, canvas.height);
        lastDrawnFrameRef.current = resolvedIdx;
      }
    };

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      if (isHero) {
        const st = ScrollTrigger.create({
          trigger: container,
          start: "top 80",
          end: () => `+=${Math.round(window.innerHeight * 1.25)}`,
          pin,
          pinSpacing: true,
          scrub: 0.45,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyProgress(self.progress),
        });
        return () => st.kill();
      }

      const st = ScrollTrigger.create({
        trigger: container,
        start: () => {
          const boxH = pin.getBoundingClientRect().height || 440;
          const topOffset = Math.max(
            96,
            Math.round((window.innerHeight - 80 - boxH) / 2) + 80
          );
          return `top ${topOffset}`;
        },
        end: () => `+=${Math.round(window.innerHeight * 1.05)}`,
        pin,
        pinSpacing: true,
        scrub: 0.45,
        anticipatePin: 1,
        fastScrollEnd: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
      });
      return () => st.kill();
    });

    mm.add("(max-width: 1023px)", () => {
      const targetEl = isHero ? container : stageBoxRef.current ?? container;
      const st = ScrollTrigger.create({
        trigger: targetEl,
        start: () => {
          if (isHero) {
            const navH = window.innerWidth >= 640 ? 80 : 64;
            return `top ${navH}`;
          }
          return "top 88%";
        },
        end: () => {
          if (isHero) {
            return `bottom ${window.innerWidth >= 640 ? 120 : 96}`;
          }
          return "bottom 30%";
        },
        pin: false,
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
      });
      return () => st.kill();
    });

    return () => mm.revert();
  }, [frameCount, reducedMotion, variant]);

  const currentStage =
    stages[Math.min(activeStage, stages.length - 1)] ?? stages[0];
  const isHero = variant === "hero";
  const videoOnRight = variant === "split-right" || variant === "craft-zigzag";
  const heroAlign =
    currentStage?.align === "right" ? "lg:justify-end" : "lg:justify-start";

  const visualMedia = (
    <div
      ref={stageBoxRef}
      className={
        isHero
          ? "relative aspect-video w-full overflow-hidden bg-black lg:aspect-auto lg:h-full"
          : "relative aspect-video w-full overflow-hidden rounded-[20px] border border-white/18 bg-black shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
      }
    >
      <Image
        src={posterWebp}
        alt={alt}
        fill
        sizes={isHero ? "100vw" : "(min-width: 1024px) 58vw, 100vw"}
        priority={preloadImmediate}
        className="object-cover"
      />

      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />
      )}

      {/* Scroll Stage Progress Line */}
      <div
        aria-hidden="true"
        className="absolute right-0 bottom-0 left-0 z-20 h-1 bg-white/10"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-gradient-to-r from-[#C72026] via-[#F47A20] to-[#E7AD4E]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );

  const storyCard = (
    <div
      className={
        isHero
          ? "cinematic-glass lg:pointer-events-auto mx-auto w-full max-w-[340px] p-3.5 lg:mx-0 lg:w-[290px] lg:max-w-[290px] lg:p-4"
          : "cinematic-glass w-full p-6 sm:p-7 lg:p-8"
      }
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate rounded-full border border-white/25 bg-transparent px-2.5 py-0.5 text-[9px] leading-tight font-semibold tracking-wide text-[#E7AD4E] uppercase">
          {currentStage?.badge}
        </span>
        <button
          type="button"
          onClick={() => setShowClipModal(true)}
          aria-label={`Play 10 second video clip for ${currentStage?.title}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-transparent px-2 py-0.5 text-[10px] font-medium text-[#FFF7EC] transition hover:border-white/45 hover:bg-white/[0.10]"
        >
          <Play className="h-2.5 w-2.5 fill-current" />
          <span>10s Clip</span>
        </button>
      </div>

      {isHero ? (
        <h1 className="font-display text-lg leading-tight font-bold tracking-tight text-[#FFF7EC] sm:text-xl">
          {currentStage?.title}
        </h1>
      ) : (
        <h2 className="font-display text-2xl leading-tight font-bold tracking-tight text-[#FFF7EC] sm:text-3xl">
          {currentStage?.title}
        </h2>
      )}

      {urduHeadline && activeStage === 0 && (
        <p className="font-urdu mt-0.5 text-sm text-[#E7AD4E]" lang="ur" dir="rtl">
          {urduHeadline}
        </p>
      )}

      <p
        className={
          isHero
            ? "mt-1.5 line-clamp-3 text-xs leading-snug text-[#FFF7EC]/92"
            : "mt-3 text-sm leading-relaxed text-[#FFF7EC]/88"
        }
      >
        {currentStage?.description}
      </p>

      {stages.length > 1 && (
        <div
          className={isHero ? "mt-2.5 flex items-center gap-1.5" : "mt-4 flex items-center gap-1.5"}
          aria-label="Scene chapter progress"
        >
          {stages.map((st, idx) => (
            <span
              key={st.badge}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === activeStage ? "w-6 bg-[#E7AD4E]" : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>
      )}

      {actions && (
        <div className={isHero ? "mt-3 flex flex-wrap gap-2" : "mt-5 flex flex-wrap gap-3"}>
          {actions}
        </div>
      )}
    </div>
  );

  return (
    <section
      ref={containerRef}
      aria-label={currentStage?.title ?? alt}
      className={
        isHero
          ? "relative w-full bg-[#101010]"
          : "relative w-full border-y border-white/10 bg-[#12100E] py-12 sm:py-16 lg:py-20"
      }
    >
      {isHero ? (
        <div
          ref={pinRef}
          className="relative flex w-full flex-col justify-between bg-[#101010] lg:block lg:h-[calc(100svh-5rem)] lg:overflow-hidden"
        >
          {visualMedia}
          <div
            className={`relative z-10 w-full px-3 py-3 sm:px-6 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-5 lg:py-0 lg:flex ${heroAlign}`}
          >
            {storyCard}
          </div>
        </div>
      ) : (
        <div ref={pinRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
            <div
              className={`order-1 ${
                videoOnRight ? "lg:order-2 lg:col-span-7" : "lg:order-1 lg:col-span-7"
              }`}
            >
              {visualMedia}
            </div>
            <div
              className={`order-2 ${
                videoOnRight ? "lg:order-1 lg:col-span-5" : "lg:order-2 lg:col-span-5"
              }`}
            >
              {storyCard}
            </div>
          </div>
        </div>
      )}

      {/* Optional Silent Clip Modal Fallback */}
      {showClipModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${currentStage?.title} video preview`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#101010] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="text-sm font-semibold text-[#FFF7EC]">
                ALZAIKA SAJJI POINT — {currentStage?.badge}
              </p>
              <button
                type="button"
                onClick={() => setShowClipModal(false)}
                aria-label="Close video modal"
                className="rounded-lg p-1.5 text-[#FFF7EC]/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <video
              src={videoMp4}
              poster={posterWebp}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="aspect-video w-full bg-black"
            />
          </div>
        </div>
      )}
    </section>
  );
}
