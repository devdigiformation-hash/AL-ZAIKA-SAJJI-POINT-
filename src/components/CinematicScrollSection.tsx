"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play, X } from "lucide-react";

export interface StoryStage {
  badge: string;
  title: string;
  description: string;
  align?: "left" | "right" | "center";
}

interface CinematicScrollSectionProps {
  sceneId: "scene-1" | "scene-2" | "scene-3";
  frameCount?: number;
  posterWebp: string;
  videoMp4: string;
  alt: string;
  preloadImmediate?: boolean;
  variant: "hero" | "split-right" | "split-left" | "craft-zigzag" | "dining";
  stages: StoryStage[];
  actions?: React.ReactNode;
  urduHeadline?: string;
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const ENTER_THRESHOLD = 0.35;
const EXIT_THRESHOLD = 0.08;

export function CinematicScrollSection({
  sceneId,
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
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Track active visibility with hysteresis and whether the current visit finished
  const isActiveInViewRef = useRef(false);
  const hasEndedRef = useRef(false);
  const activeStageRef = useRef(0);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const [shouldPreload, setShouldPreload] = useState(preloadImmediate);
  const [activeStage, setActiveStage] = useState(0);
  const [showClipModal, setShowClipModal] = useState(false);

  // Lazy preload upcoming videos right before they enter the viewport
  useEffect(() => {
    if (preloadImmediate || shouldPreload) return;
    const box = stageBoxRef.current;
    if (!box) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldPreload(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px 0px" }
    );
    io.observe(box);
    return () => io.disconnect();
  }, [preloadImmediate, shouldPreload]);

  // Visibility-driven automatic playback:
  // - Enter (>= 0.35 visible): restart from 0s and play naturally
  // - Stay visible after reaching end: hold final frame (do not auto-loop)
  // - Exit (<= 0.08 visible): pause and reset to 0s so next entry plays fresh
  useEffect(() => {
    const box = stageBoxRef.current;
    const video = videoRef.current;
    if (!box || !video || reducedMotion) return;

    const isFirstObservationRef = { current: true };

    const startPlayback = () => {
      hasEndedRef.current = false;
      try {
        if (video.currentTime > 0.15) {
          video.currentTime = 0;
        }
      } catch {
        // Ignore seek errors before metadata is loaded
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      activeStageRef.current = 0;
      setActiveStage(0);
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Graceful fallback if browser blocks autoplay
        });
      }
    };

    const resetOnExit = () => {
      video.pause();
      hasEndedRef.current = false;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is loaded
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      activeStageRef.current = 0;
      setActiveStage(0);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const ratio = entry.intersectionRatio;
          const isInitialHeroPlaying =
            isFirstObservationRef.current &&
            preloadImmediate &&
            !video.paused &&
            video.currentTime < 4;
          isFirstObservationRef.current = false;

          if (!entry.isIntersecting || ratio <= EXIT_THRESHOLD) {
            if (isActiveInViewRef.current || !video.paused || video.currentTime > 0) {
              isActiveInViewRef.current = false;
              resetOnExit();
            }
            continue;
          }

          if (!isActiveInViewRef.current && ratio >= ENTER_THRESHOLD) {
            isActiveInViewRef.current = true;
            setShouldPreload(true);
            if (!isInitialHeroPlaying) {
              startPlayback();
            }
            continue;
          }

          if (
            isActiveInViewRef.current &&
            !hasEndedRef.current &&
            video.paused &&
            ratio >= ENTER_THRESHOLD
          ) {
            const p = video.play();
            if (p && typeof p.catch === "function") {
              p.catch(() => {});
            }
          }
        }
      },
      { threshold: [0, EXIT_THRESHOLD, ENTER_THRESHOLD, 0.7] }
    );

    io.observe(box);
    return () => {
      io.disconnect();
      video.pause();
    };
  }, [reducedMotion, preloadImmediate]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !isActiveInViewRef.current) return;
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10;
    const p = Math.min(1, Math.max(0, video.currentTime / duration));

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p})`;
    }

    const nextStage = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
    if (activeStageRef.current !== nextStage) {
      activeStageRef.current = nextStage;
      setActiveStage(nextStage);
    }
  };

  const handleEnded = () => {
    hasEndedRef.current = true;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(1)";
    }
    const lastStage = Math.max(0, stages.length - 1);
    if (activeStageRef.current !== lastStage) {
      activeStageRef.current = lastStage;
      setActiveStage(lastStage);
    }
  };

  const currentStage =
    stages[Math.min(activeStage, stages.length - 1)] ?? stages[0];
  const isHero = variant === "hero";
  const videoOnRight = variant === "split-right" || variant === "craft-zigzag";

  const visualMedia = (
    <div className="w-full" data-scene-id={sceneId}>
      <div
        ref={stageBoxRef}
        className={
          isHero
            ? "relative aspect-video w-full overflow-hidden bg-black lg:aspect-auto lg:h-[calc(100svh-5rem-4px)]"
            : "relative aspect-video w-full overflow-hidden rounded-[20px] border border-white/18 bg-black shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
        }
      >
        <video
          ref={videoRef}
          autoPlay={preloadImmediate && !reducedMotion}
          muted
          playsInline
          preload={shouldPreload ? "auto" : "metadata"}
          poster={posterWebp}
          aria-label={alt}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          className="h-full w-full object-cover"
        >
          <source src={videoMp4} type="video/mp4" />
        </video>
      </div>

      {/* Subtle playback progress track positioned outside the video container */}
      <div
        aria-hidden="true"
        className={
          isHero
            ? "h-1 w-full bg-white/10"
            : "mx-auto mt-2.5 h-1 w-[94%] overflow-hidden rounded-full bg-white/10"
        }
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-gradient-to-r from-[#C72026] via-[#F47A20] to-[#E7AD4E] transition-transform duration-150"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );

  const storyCard = (
    <div
      className={
        isHero
          ? "cinematic-glass w-full p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-10"
          : "cinematic-glass flex min-h-[280px] w-full flex-col justify-between p-6 sm:p-7 lg:p-8"
      }
    >
      <div className={isHero ? "lg:max-w-2xl" : ""}>
        <div className="mb-2 flex items-center justify-between gap-2 lg:justify-start lg:gap-3">
          <span className="min-w-0 truncate rounded-full border border-white/25 bg-transparent px-2.5 py-0.5 text-[9.5px] leading-tight font-semibold tracking-wide text-[#E7AD4E] uppercase">
            {currentStage?.badge}
          </span>
          <button
            type="button"
            onClick={() => setShowClipModal(true)}
            aria-label={`Play expanded video player for ${currentStage?.title}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-transparent px-2.5 py-0.5 text-[10px] font-medium text-[#FFF7EC] transition hover:border-white/45 hover:bg-white/[0.10]"
          >
            <Play className="h-2.5 w-2.5 fill-current" />
            <span>10s Clip</span>
          </button>
        </div>

        {isHero ? (
          <h1 className="font-display text-2xl leading-tight font-bold tracking-tight text-[#FFF7EC] sm:text-4xl">
            {currentStage?.title}
          </h1>
        ) : (
          <h2 className="font-display text-2xl leading-tight font-bold tracking-tight text-[#FFF7EC] sm:text-3xl">
            {currentStage?.title}
          </h2>
        )}

        {urduHeadline && activeStage === 0 && (
          <p className="font-urdu mt-1 text-base text-[#E7AD4E]" lang="ur" dir="rtl">
            {urduHeadline}
          </p>
        )}

        <p className="mt-2.5 text-sm leading-relaxed text-[#FFF7EC]/88">
          {currentStage?.description}
        </p>
      </div>

      <div className={isHero ? "mt-5 flex flex-col items-start lg:mt-0 lg:shrink-0 lg:items-end" : ""}>
        {stages.length > 1 && (
          <div
            className={isHero ? "flex items-center gap-1.5" : "mt-4 flex items-center gap-1.5"}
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
          <div className={isHero ? "mt-4 flex flex-wrap gap-3" : "mt-5 flex flex-wrap gap-3"}>
            {actions}
          </div>
        )}
      </div>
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
        <>
          <div className="relative w-full bg-black">{visualMedia}</div>
          <div className="border-t border-white/10 bg-[#12100E] py-8 sm:py-10">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">{storyCard}</div>
          </div>
        </>
      ) : (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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

      {/* Optional Expanded Video Modal */}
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
              playsInline
              className="aspect-video w-full bg-black"
            />
          </div>
        </div>
      )}
    </section>
  );
}
