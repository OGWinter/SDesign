import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  GALLERY_CONFIG,
  HAS_OPTIONAL_SKY_IMAGE,
  LOADER_TIMINGS,
  LOADER_VARIANT,
} from '../config';
import { getGalleryCards, SITE_CONTENT } from '../data/content';
import { useTheme } from '../context/ThemeContext';
import {
  formatCardTransform,
  getConcaveCardPose,
  getResponsiveGalleryMetrics,
} from '../utils/galleryLayout';
import {
  computeArchCardPose,
  computeRingCardPose,
  getLoaderDriftDeg,
} from '../utils/loaderChoreography';
import { preloadImages } from '../utils/preloadImages';
import ShaktiLockup from './ShaktiLockup';
import SkyBackdrop from './SkyBackdrop';
import SlotCounter from './SlotCounter';

let hasCompletedLoaderInPage = false;

function resolveActiveVariant() {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('loader');
    if (param === 'arch' || param === 'ring') {
      return param;
    }
  }
  return LOADER_VARIANT;
}

export function shouldSkipLoaderInSession() {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('replay') === '1' || params.get('loader')) {
    return false;
  }
  if (window.location.hash) {
    return true;
  }
  if (LOADER_TIMINGS.playOnReload) {
    return hasCompletedLoaderInPage;
  }
  try {
    return sessionStorage.getItem(LOADER_TIMINGS.sessionStorageKey) === '1';
  } catch {
    return false;
  }
}

export default function Loader({
  onComplete,
  onRevealContent,
  onImperativeHandoff,
  heroSkyRef,
  variantOverride,
}) {
  const { skyTheme } = useTheme();
  const variant = useMemo(
    () => variantOverride || resolveActiveVariant(),
    [variantOverride]
  );

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const metrics = useMemo(
    () => getResponsiveGalleryMetrics(viewport.width),
    [viewport.width]
  );
  const cards = useMemo(
    () => getGalleryCards(metrics.cardCount),
    [metrics.cardCount]
  );

  const rootRef = useRef(null);
  const whiteBgRef = useRef(null);
  const skyTopRef = useRef(null);
  const skyLowerExtRef = useRef(null);
  const stage3DRef = useRef(null);
  const chromeRef = useRef(null);
  const counterRef = useRef(null);
  const cardRefs = useRef([]);
  const streakRefs = useRef([]);
  const completedRef = useRef(false);
  const revealTriggeredRef = useRef(false);

  useEffect(() => {
    const onResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    completedRef.current = false;
    revealTriggeredRef.current = false;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const finishLoader = (handoff = { rotationOffsetDeg: 0, velocityPerFrame: 0 }) => {
      if (completedRef.current) return;
      completedRef.current = true;
      hasCompletedLoaderInPage = true;
      try {
        sessionStorage.setItem(LOADER_TIMINGS.sessionStorageKey, '1');
      } catch {
        // Ignore storage errors
      }
      onComplete?.(handoff);
    };

    const startPerf = performance.now();
    const recordMetric = (key, value) => {
      if (typeof window !== 'undefined') {
        window.__SHAKTI_LOADER_METRICS__ = {
          ...(window.__SHAKTI_LOADER_METRICS__ || {}),
          variant,
          viewportWidth: window.innerWidth,
          reducedMotion: prefersReducedMotion,
          [key]: Math.round(value),
        };
      }
    };
    recordMetric('startPerfMs', 0);

    // Preload unique card images + optional sky image
    const urls = cards.map((item) => item.project.cover.src);
    if (HAS_OPTIONAL_SKY_IMAGE) {
      urls.push(skyTheme.optionalImage);
    }

    let realPreloadFraction = 0;
    let preloadDone = false;
    const preloader = preloadImages(urls, {
      onProgress: (frac) => {
        realPreloadFraction = frac;
      },
      timeoutMs: 4500,
    });
    preloader.promise.then(() => {
      preloadDone = true;
      recordMetric('imagesPreloadedMs', performance.now() - startPerf);
    });

    // Measure hero sky vertical delta at scrollY = 0 so 4..6s lands directly inside #hero-sky
    const heroRect = heroSkyRef?.current?.getBoundingClientRect();
    const scrollYOffset = window.scrollY || window.pageYOffset || 0;
    const heroTopAtZero = heroRect ? heroRect.top + scrollYOffset : 0;
    const heroHeight = heroRect ? heroRect.height : viewport.height * 0.7;
    const heroBottomAtZero = heroTopAtZero + heroHeight;
    const heroCenterY = heroTopAtZero + heroHeight / 2;
    const heroDeltaY = heroCenterY - viewport.height / 2;

    if (skyTopRef.current) {
      skyTopRef.current.style.height = `${Math.round(heroHeight)}px`;
    }
    if (skyLowerExtRef.current) {
      skyLowerExtRef.current.style.top = `${Math.round(heroBottomAtZero)}px`;
    }

    // Reduced-motion path: skip build-up and fade smoothly to finished gallery in 1s
    if (prefersReducedMotion) {
      cards.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;
        const settled = getConcaveCardPose(idx, cards.length, metrics);
        settled.y += heroDeltaY;
        el.style.transform = formatCardTransform(settled);
        el.style.opacity = '1';
      });
      if (counterRef.current) counterRef.current.setValue(100);
      if (skyTopRef.current) skyTopRef.current.style.opacity = '1';
      if (skyLowerExtRef.current) skyLowerExtRef.current.style.opacity = '0';
      onRevealContent?.();

      const rmTl = gsap.timeline({
        onComplete: () => {
          recordMetric('completeMs', performance.now() - startPerf);
          finishLoader({ rotationOffsetDeg: 0, velocityPerFrame: 0 });
        },
      });
      rmTl.to(
        [whiteBgRef.current, skyTopRef.current, chromeRef.current],
        {
          opacity: 0,
          duration: LOADER_TIMINGS.reducedMotionFadeMs / 1000,
          ease: 'power2.out',
        },
        0
      );

      return () => {
        preloader.cancel();
        rmTl.kill();
      };
    }

    // Timeline parameters
    const totalSec = LOADER_TIMINGS.totalDurationMs / 1000;
    const counterMinSec = Math.max(
      LOADER_TIMINGS.minPreloadMs / 1000,
      variant === 'arch' ? 3.7 : 4.0
    );
    const skyStartSec =
      variant === 'arch'
        ? LOADER_TIMINGS.arch.fanCompleteEnd
        : LOADER_TIMINGS.ring.orbitRingEnd;
    const skyEndSec =
      variant === 'arch'
        ? LOADER_TIMINGS.arch.skyAndTipEnd
        : LOADER_TIMINGS.ring.skyAndTiltEnd;

    let loggedCounter100 = false;
    let loggedPhase1 = false;
    let loggedPhase2 = false;
    let loggedPhase3 = false;

    const state = { t: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        recordMetric('completeMs', performance.now() - startPerf);
        const handoff = {
          rotationOffsetDeg: getLoaderDriftDeg(totalSec),
          velocityPerFrame: GALLERY_CONFIG.autoRotateSpeed,
          handoffPerfNow: performance.now(),
        };
        onImperativeHandoff?.(handoff);
        if (rootRef.current) {
          rootRef.current.style.display = 'none';
        }
        finishLoader(handoff);
      },
    });

    tl.to(state, {
      t: totalSec,
      duration: totalSec,
      ease: 'none',
      onUpdate: () => {
        const tSec = state.t;
        const elapsedMs = performance.now() - startPerf;

        // Enforce real image preloading gate right before 100% if network is slow
        if (!preloadDone && tSec >= counterMinSec - 0.12 && elapsedMs < 8500) {
          tl.pause();
          const checkResume = () => {
            if (preloadDone || performance.now() - startPerf >= 8500) {
              tl.resume();
            } else {
              requestAnimationFrame(checkResume);
            }
          };
          requestAnimationFrame(checkResume);
        }

        // Update slot counter with smooth editorial easing (never hits 100 before minPreloadMs 3.5s)
        const rawTimeFrac = Math.min(1, tSec / counterMinSec);
        const easedTimeFrac =
          rawTimeFrac < 0.5
            ? 2 * rawTimeFrac * rawTimeFrac
            : 1 - Math.pow(-2 * rawTimeFrac + 2, 2) / 2;
        const gatedFrac = preloadDone
          ? easedTimeFrac
          : Math.min(easedTimeFrac, Math.max(0.08, realPreloadFraction * 0.96));
        const counterVal = gatedFrac * 100;
        counterRef.current?.setValue(counterVal);

        if (!loggedCounter100 && counterVal >= 99.9) {
          loggedCounter100 = true;
          recordMetric('counter100Ms', elapsedMs);
        }

        // Record variant milestone timestamps
        if (variant === 'arch') {
          if (!loggedPhase1 && tSec >= 1.0) {
            loggedPhase1 = true;
            recordMetric('phase1DropEndMs', elapsedMs);
          }
          if (!loggedPhase2 && tSec >= 3.0) {
            loggedPhase2 = true;
            recordMetric('phase2ArchEndMs', elapsedMs);
          }
          if (!loggedPhase3 && tSec >= 4.0) {
            loggedPhase3 = true;
            recordMetric('phase3SkyTipEndMs', elapsedMs);
          }
        } else {
          if (!loggedPhase1 && tSec >= 1.5) {
            loggedPhase1 = true;
            recordMetric('phase1TumbleEndMs', elapsedMs);
          }
          if (!loggedPhase2 && tSec >= 4.0) {
            loggedPhase2 = true;
            recordMetric('phase2RingEndMs', elapsedMs);
          }
          if (!loggedPhase3 && tSec >= 4.8) {
            loggedPhase3 = true;
            recordMetric('phase3SkyTiltEndMs', elapsedMs);
          }
        }

        // Smooth White -> Sky crossfade (sine in-out feel)
        const rawSkyP = Math.max(
          0,
          Math.min(1, (tSec - skyStartSec) / Math.max(0.1, skyEndSec - skyStartSec))
        );
        const skyProgress = 0.5 - 0.5 * Math.cos(Math.PI * rawSkyP);
        if (whiteBgRef.current) {
          whiteBgRef.current.style.opacity = (1 - skyProgress).toFixed(4);
        }

        // Upper sky (#hero-sky twin) stays crisp opaque behind Navbar (z-[70]) until Loader unmounts at 6.0s
        if (skyTopRef.current) {
          skyTopRef.current.style.opacity = skyProgress.toFixed(4);
        }

        // Lower sky continuation fades smoothly out over 1.15s (4.45..5.6s) to reveal the
        // statement band background seamlessly before/during the statement text entrance.
        if (skyLowerExtRef.current) {
          const lowerOutP = Math.max(0, Math.min(1, (tSec - 4.45) / 1.15));
          const lowerOutEase = lowerOutP * lowerOutP * (3 - 2 * lowerOutP);
          skyLowerExtRef.current.style.opacity = (skyProgress * (1 - lowerOutEase)).toFixed(4);
        }

        // Align 3D perspective-origin smoothly with #hero-sky center (3.65..5.65s) so handoff has 0px camera shift
        if (stage3DRef.current) {
          const perspP = Math.max(0, Math.min(1, (tSec - 3.65) / 2.0));
          const perspEase = perspP * perspP * (3 - 2 * perspP);
          const originY = viewport.height * 0.5 + (heroCenterY - viewport.height * 0.5) * perspEase;
          stage3DRef.current.style.perspectiveOrigin = `50% ${originY.toFixed(1)}px`;
        }

        // Trigger smooth statement text + navbar entrance at 4.85s (once loader chrome has faded)
        if (!revealTriggeredRef.current && tSec >= 4.85) {
          revealTriggeredRef.current = true;
          onRevealContent?.();
        }

        // Chrome fades out smoothly with slight upward lift during settle (4.25..5.25s)
        const rawChromeFade = Math.max(0, Math.min(1, (tSec - 4.25) / 1.0));
        const chromeFade = rawChromeFade * rawChromeFade * (3 - 2 * rawChromeFade);
        if (chromeRef.current) {
          chromeRef.current.style.opacity = (1 - chromeFade).toFixed(4);
          chromeRef.current.style.transform = `translate3d(0, ${(-chromeFade * 10).toFixed(2)}px, 0)`;
        }

        // Update 3D transforms for all cards
        for (let i = 0; i < cards.length; i += 1) {
          const el = cardRefs.current[i];
          if (!el) continue;

          const pose =
            variant === 'ring'
              ? computeRingCardPose({
                  index: i,
                  total: cards.length,
                  tSec,
                  metrics,
                  heroDeltaY,
                })
              : computeArchCardPose({
                  index: i,
                  total: cards.length,
                  tSec,
                  metrics,
                  viewportHeight: viewport.height,
                  heroDeltaY,
                });

          el.style.transform = formatCardTransform(pose);
          el.style.opacity = pose.opacity.toFixed(4);
        }

        // Update Variant A trailing streak lines on lead card (0..1s)
        if (variant === 'arch') {
          const showStreak = tSec <= 1.05;
          const streakAlpha = showStreak
            ? tSec < 0.72
              ? Math.min(1, tSec / 0.2) * 0.65
              : Math.max(0, (1.0 - tSec) / 0.28) * 0.65
            : 0;
          const leadDropP = Math.min(1, tSec / 0.92);
          const leadEased = 1 - Math.pow(1 - leadDropP, 3);
          const leadY = -viewport.height * 0.62 * (1 - leadEased);
          const streakScaleY = showStreak ? Math.max(0.05, 1 - leadDropP * 0.92) : 0;

          const archScale = metrics.isMobile ? 0.56 : 0.54;
          streakRefs.current.forEach((streakEl, sIdx) => {
            if (!streakEl) return;
            const xOffset =
              (sIdx === 0 ? -1 : 1) * (metrics.cardSize.width * archScale * 0.36);
            const yOffset = leadY - metrics.cardSize.height * archScale * 0.56;
            streakEl.style.opacity = streakAlpha.toFixed(4);
            streakEl.style.transform = `translate3d(${xOffset.toFixed(1)}px, ${yOffset.toFixed(1)}px, 0) scaleY(${streakScaleY.toFixed(3)})`;
          });
        }
      },
    });

    return () => {
      preloader.cancel();
      tl.kill();
    };
  }, [cards, heroSkyRef, metrics, onComplete, onImperativeHandoff, onRevealContent, skyTheme.optionalImage, variant, viewport.height]);

  return (
    <div
      ref={rootRef}
      aria-label="Loading Shakti Studio portfolio"
      className="fixed inset-0 z-[60] overflow-hidden"
    >
      {/* Upper sky backdrop matching #hero-sky exactly */}
      <div
        ref={skyTopRef}
        className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] min-h-[520px] max-h-[820px]"
        style={{ opacity: 0 }}
      >
        <SkyBackdrop />
      </div>

      {/* Lower sky continuation that dissolves gently into the statement band */}
      <div
        ref={skyLowerExtRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          opacity: 0,
          backgroundColor: 'var(--theme-sky-bottom)',
        }}
      />

      {/* White backdrop layer (fades out as sky fades in) */}
      <div
        ref={whiteBgRef}
        className="pointer-events-none absolute inset-0 bg-bg"
        style={{ opacity: 1 }}
      />

      {/* 3D Card Stage */}
      <div
        ref={stage3DRef}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        style={{ perspective: `${metrics.perspective}px` }}
      >
        {/* Two thin trailing streak lines for Variant A lead card */}
        {variant === 'arch' &&
          [0, 1].map((sIdx) => (
            <div
              key={sIdx}
              ref={(el) => {
                streakRefs.current[sIdx] = el;
              }}
              aria-hidden="true"
              className="absolute h-36 w-[1.5px] origin-bottom will-change-transform"
              style={{
                opacity: 0,
                background:
                  'linear-gradient(180deg, transparent 0%, var(--theme-accent-soft) 55%, var(--theme-ink) 100%)',
              }}
            />
          ))}

        <div
          className="relative flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            width: `${metrics.cardSize.width}px`,
            height: `${metrics.cardSize.height}px`,
          }}
        >
          {cards.map((item, idx) => (
            <div
              key={item.cardKey}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="absolute inset-0 overflow-hidden bg-bg-soft"
              style={{
                borderRadius: `${GALLERY_CONFIG.cardDimensions.borderRadiusPx}px`,
                opacity: 0,
                willChange: 'transform, opacity',
              }}
            >
              <img
                src={item.project.cover.src}
                alt=""
                width={item.project.cover.width}
                height={item.project.cover.height}
                loading="eager"
                decoding="async"
                className="h-full w-full object-contain"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Shared Loader Chrome (Top-left wordmark, Top-right counter, Bottom-left icon) */}
      <div
        ref={chromeRef}
        className="pointer-events-none relative z-30 flex h-full w-full flex-col justify-between p-5 sm:p-8 lg:p-10"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center">
            <ShaktiLockup className="h-14 w-auto text-ink sm:h-20 lg:h-24" />
            <span className="sr-only">{SITE_CONTENT.brand.loaderWordmark}</span>
          </div>
          <SlotCounter ref={counterRef} label="LOADING WORK" />
        </div>

        <div className="flex items-end justify-between">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-bg/80 text-sm text-ink"
          >
            ↗
          </span>
        </div>
      </div>
    </div>
  );
}
