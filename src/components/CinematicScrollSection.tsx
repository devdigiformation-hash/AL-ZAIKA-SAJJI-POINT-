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
  variant: "hero" | "craft-zigzag" | "dining";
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameIdxRef = useRef<number>(0);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const [shouldLoad, setShouldLoad] = useState(preloadImmediate);
  const [activeStage, setActiveStage] = useState(0);
  const [framesLoadedCount, setFramesLoadedCount] = useState(0);
  const [totalTargetFrames, setTotalTargetFrames] = useState(frameCount);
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
      { rootMargin: "1000px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [preloadImmediate, shouldLoad]);

  // Frame preloader with mobile/low-memory stride safeguards
  useEffect(() => {
    if (!shouldLoad || reducedMotion) return;
    let cancelled = false;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const isNarrow = window.innerWidth < 768;
    const lowMem = (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || !!nav.connection?.saveData;
    const stride = isNarrow || lowMem ? 2 : 1;

    const indices: number[] = [];
    for (let i = 1; i <= frameCount; i += stride) {
      indices.push(i);
    }
    if (indices[indices.length - 1] !== frameCount) {
      indices.push(frameCount);
    }

    framesRef.current = new Array(frameCount).fill(null);

    const drawCurrent = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const idx = currentFrameIdxRef.current;
      let img = framesRef.current[idx];
      if (!img || !img.complete || img.naturalWidth === 0) {
        // Fallback to nearest loaded frame
        for (let offset = 1; offset < frameCount; offset++) {
          const prev = framesRef.current[idx - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            break;
          }
          const next = framesRef.current[idx + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            break;
          }
        }
      }
      if (img && img.complete && img.naturalWidth > 0) {
        drawImageCover(ctx, img, canvas.width, canvas.height);
      }
    };

    const loadSingle = (frameNum: number) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return resolve();
          framesRef.current[frameNum - 1] = img;
          setFramesLoadedCount((c) => c + 1);
          if (frameNum === 1 || Math.abs(frameNum - 1 - currentFrameIdxRef.current) <= 2) {
            drawCurrent();
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = `/assets/frames/${sceneId}/frame-${padFrame(frameNum)}.webp`;
      });

    (async () => {
      if (!cancelled) {
        setTotalTargetFrames(indices.length);
      }
      // Load keyframe 1 immediately, then load remaining in controlled 6-item batches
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
    };
  }, [shouldLoad, reducedMotion, frameCount, sceneId]);

  // Canvas responsive sizing
  useEffect(() => {
    const canvas = canvasRef.current;
    const pin = pinRef.current;
    if (!canvas || !pin || reducedMotion) return;

    const resize = () => {
      const rect = pin.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      const img = framesRef.current[currentFrameIdxRef.current];
      if (ctx && img && img.complete && img.naturalWidth > 0) {
        drawImageCover(ctx, img, canvas.width, canvas.height);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(pin);
    return () => ro.disconnect();
  }, [reducedMotion]);

  // GSAP ScrollTrigger scrub + pin
  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    const pin = pinRef.current;
    const canvas = canvasRef.current;
    if (!container || !pin || !canvas) return;

    const ctx = gsap.context(() => {
      const scrubState = { frame: 0 };
      const st = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * 2.1)}`,
        pin: pin,
        pinSpacing: true,
        scrub: 0.55,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrubState.frame = Math.min(frameCount - 1, Math.max(0, Math.round(p * (frameCount - 1))));
          currentFrameIdxRef.current = scrubState.frame;

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }

          const stageIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
          setActiveStage((prev) => (prev === stageIdx ? prev : stageIdx));

          const c2d = canvas.getContext("2d");
          if (!c2d) return;
          let img = framesRef.current[scrubState.frame];
          if (!img || !img.complete || img.naturalWidth === 0) {
            for (let d = 1; d < frameCount; d++) {
              const before = framesRef.current[scrubState.frame - d];
              if (before && before.complete && before.naturalWidth > 0) {
                img = before;
                break;
              }
              const after = framesRef.current[scrubState.frame + d];
              if (after && after.complete && after.naturalWidth > 0) {
                img = after;
                break;
              }
            }
          }
          if (img && img.complete && img.naturalWidth > 0) {
            drawImageCover(c2d, img, canvas.width, canvas.height);
          }
        },
      });
      return () => st.kill();
    }, containerRef);

    return () => ctx.revert();
  }, [frameCount, reducedMotion]);

  const currentStage = stages[Math.min(activeStage, stages.length - 1)] ?? stages[0];
  const isZigzag = variant === "craft-zigzag";
  const align = isZigzag ? (activeStage % 2 === 1 ? "right" : "left") : currentStage?.align ?? "left";

  return (
    <section
      ref={containerRef}
      aria-label={currentStage?.title ?? alt}
      className="relative w-full bg-[#101010]"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] w-full items-end overflow-hidden pt-20 pb-10 sm:items-center sm:pt-24 sm:pb-12"
      >
        {/* High-res Poster Fallback Layer */}
        <Image
          src={posterWebp}
          alt={alt}
          fill
          sizes="100vw"
          priority={preloadImmediate}
          className="object-cover"
        />

        {/* Deterministic Scrubbed Frame Canvas */}
        {!reducedMotion && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Scrim for Guaranteed WCAG AA Contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/45 to-[#101010]/65 sm:bg-gradient-to-r sm:from-[#101010]/90 sm:via-[#101010]/45 sm:to-[#101010]/45"
        />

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

        {/* Content Overlay Grid */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex w-full transition-all duration-500 ${
              align === "right"
                ? "justify-end"
                : align === "center"
                ? "justify-center text-center"
                : "justify-start"
            }`}
          >
            <div className="glass-panel max-w-xl rounded-3xl p-6 shadow-2xl shadow-black/60 sm:p-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E7AD4E]/40 bg-[#C72026]/20 px-3 py-1 text-xs font-semibold tracking-wider text-[#E7AD4E] uppercase">
                  {currentStage?.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setShowClipModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-medium text-[#FFF7EC]/85 transition hover:border-[#E7AD4E]/60 hover:text-[#E7AD4E]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play 10s Clip</span>
                </button>
              </div>

              {variant === "hero" ? (
                <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-[#FFF7EC] sm:text-5xl lg:text-6xl">
                  {currentStage?.title}
                </h1>
              ) : (
                <h2 className="font-display text-3xl leading-[1.1] font-bold tracking-tight text-[#FFF7EC] sm:text-4xl lg:text-5xl">
                  {currentStage?.title}
                </h2>
              )}

              {urduHeadline && activeStage === 0 && (
                <p
                  className="font-urdu mt-2 text-lg text-[#E7AD4E]"
                  lang="ur"
                  dir="rtl"
                >
                  {urduHeadline}
                </p>
              )}

              <p className="mt-4 text-sm leading-relaxed text-[#FFF7EC]/85 sm:text-base">
                {currentStage?.description}
              </p>

              {/* Stage indicator pills for manual/accessible inspection */}
              {stages.length > 1 && (
                <div className="mt-5 flex items-center gap-2" aria-label="Scene chapter progress">
                  {stages.map((st, idx) => (
                    <span
                      key={st.badge}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeStage
                          ? "w-8 bg-[#E7AD4E]"
                          : "w-3 bg-white/25"
                      }`}
                    />
                  ))}
                  {!reducedMotion && framesLoadedCount < totalTargetFrames && (
                    <span className="ml-auto text-[11px] text-[#FFF7EC]/55">
                      Loading frames {Math.min(100, Math.round((framesLoadedCount / totalTargetFrames) * 100))}%
                    </span>
                  )}
                </div>
              )}

              {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
            </div>
          </div>
        </div>
      </div>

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
