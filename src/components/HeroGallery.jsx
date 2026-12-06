import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GALLERY_CONFIG } from '../config';
import { getGalleryCards } from '../data/content';
import {
  formatCardTransform,
  getInfiniteConcaveCardPose,
  getResponsiveGalleryMetrics,
  lerp,
} from '../utils/galleryLayout';

/**
 * Interactive CSS 3D concave gallery sitting inside #hero-sky.
 * Supports drag (mouse/touch) with inertia, trackpad/wheel rotation,
 * arrow-key rotation, Tab focus-to-center, +/-6deg mouse parallax,
 * card hover lift + scale (~1.08), cursor-following "View" bubble,
 * slow idle auto-rotation, and prefers-reduced-motion compliance.
 */
const HeroGallery = forwardRef(function HeroGallery(
  { visible = true, loaderActive = false },
  ref
) {
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const metrics = useMemo(
    () => getResponsiveGalleryMetrics(viewportWidth),
    [viewportWidth]
  );
  const cards = useMemo(
    () => getGalleryCards(metrics.cardCount),
    [metrics.cardCount]
  );

  const stageWrapRef = useRef(null);
  const pivotRef = useRef(null);
  const cardRefs = useRef([]);
  const bubbleRef = useRef(null);

  // Mutable animation physics state (zero React re-renders per frame)
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const targetRotationRef = useRef(null);
  const hoveredIdxRef = useRef(null);
  const focusedIdxRef = useRef(null);
  const hoverWeightsRef = useRef([]);
  const isPausedRef = useRef(loaderActive || !visible);
  const rafIdRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const parallaxRef = useRef({ curX: 0, curY: 0, targetX: 0, targetY: 0 });
  const bubbleStateRef = useRef({
    x: 0,
    y: 0,
    curX: 0,
    curY: 0,
    scale: 0,
    isTouch: false,
  });

  const dragRef = useRef({
    active: false,
    dragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    distance: 0,
    pointerId: null,
  });
  const suppressClickRef = useRef(false);

  // Ensure hover weights array matches card count
  if (hoverWeightsRef.current.length !== cards.length) {
    hoverWeightsRef.current = new Array(cards.length).fill(0);
  }

  const applyCardTransforms = useCallback(
    (reduced) => {
      const hoverEase = reduced ? 1 : 0.16;
      for (let i = 0; i < cards.length; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const targetHover =
          hoveredIdxRef.current === i || focusedIdxRef.current === i ? 1 : 0;
        hoverWeightsRef.current[i] = lerp(
          hoverWeightsRef.current[i],
          targetHover,
          hoverEase
        );

        const pose = getInfiniteConcaveCardPose(
          i,
          cards.length,
          metrics,
          rotationRef.current,
          hoverWeightsRef.current[i]
        );

        el.style.transform = formatCardTransform(pose);
        el.style.opacity = pose.opacity.toFixed(4);
        el.style.zIndex = String(
          Math.round(1000 + pose.z + hoverWeightsRef.current[i] * 240)
        );
        el.style.pointerEvents = pose.opacity < 0.1 ? 'none' : 'auto';
      }
    },
    [cards.length, metrics]
  );

  const startLoop = useCallback(
    (initialTimestamp) => {
      if (rafIdRef.current) return;
      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      lastFrameTimeRef.current = initialTimestamp || performance.now() - 16.6667;

      const tick = (now) => {
        if (isPausedRef.current) {
          rafIdRef.current = 0;
          return;
        }

        const dtScale = Math.max(
          0.2,
          Math.min(2.5, (now - lastFrameTimeRef.current) / 16.6667)
        );
        lastFrameTimeRef.current = now;
        const reduced = motionQuery.matches;

        // 1. Rotation physics: focus snap -> smooth inertia coasting into steady idle drift
        if (targetRotationRef.current !== null) {
          const diff = targetRotationRef.current - rotationRef.current;
          if (Math.abs(diff) < 0.12 || reduced) {
            rotationRef.current = targetRotationRef.current;
            targetRotationRef.current = null;
            velocityRef.current = 0;
          } else {
            rotationRef.current += diff * Math.min(1, 0.12 * dtScale);
          }
        } else if (!dragRef.current.dragging) {
          const shouldAutoRotate =
            !reduced &&
            !dragRef.current.active &&
            hoveredIdxRef.current === null &&
            focusedIdxRef.current === null;

          const targetIdleVel = shouldAutoRotate
            ? GALLERY_CONFIG.autoRotateSpeed
            : 0;

          const dampFactor = Math.pow(
            reduced ? 0.6 : shouldAutoRotate ? 0.96 : GALLERY_CONFIG.inertiaDamping,
            dtScale
          );
          velocityRef.current =
            targetIdleVel + (velocityRef.current - targetIdleVel) * dampFactor;

          if (Math.abs(velocityRef.current) < 0.0005 && targetIdleVel === 0) {
            velocityRef.current = 0;
          }

          rotationRef.current += velocityRef.current * dtScale;
        }

        // 2. +/-6deg mouse parallax on gallery pivot
        const p = parallaxRef.current;
        if (reduced) {
          p.curX = 0;
          p.curY = 0;
        } else {
          p.curX = lerp(p.curX, p.targetX, 0.08);
          p.curY = lerp(p.curY, p.targetY, 0.08);
        }

        if (pivotRef.current) {
          const rx = -p.curY * GALLERY_CONFIG.tilt.mouseParallaxDeg;
          const ry = p.curX * GALLERY_CONFIG.tilt.mouseParallaxDeg;
          pivotRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        }

        // 3. Per-card infinite concave poses + smooth hover lift
        applyCardTransforms(reduced);

        // 4. Cursor-following "View" bubble
        if (bubbleRef.current) {
          const b = bubbleStateRef.current;
          const shouldShow =
            hoveredIdxRef.current !== null &&
            !dragRef.current.dragging &&
            !b.isTouch;

          b.curX = lerp(b.curX, b.x, reduced ? 1 : 0.2);
          b.curY = lerp(b.curY, b.y, reduced ? 1 : 0.2);
          b.scale = lerp(b.scale, shouldShow ? 1 : 0, reduced ? 1 : 0.22);

          bubbleRef.current.style.transform = `translate3d(${b.curX.toFixed(1)}px, ${b.curY.toFixed(1)}px, 0) translate(-50%, -120%) scale(${b.scale.toFixed(3)})`;
          bubbleRef.current.style.opacity = b.scale.toFixed(3);
        }

        rafIdRef.current = requestAnimationFrame(tick);
      };

      rafIdRef.current = requestAnimationFrame(tick);
    },
    [applyCardTransforms]
  );

  // Imperative zero-frame handoff called synchronously by Loader right before hiding
  useImperativeHandle(
    ref,
    () => ({
      takeOver({ rotationOffsetDeg = 0, velocityPerFrame = 0, handoffPerfNow }) {
        isPausedRef.current = false;
        rotationRef.current = rotationOffsetDeg;
        velocityRef.current = velocityPerFrame;
        targetRotationRef.current = null;
        applyCardTransforms(false);
        startLoop(handoffPerfNow);
      },
    }),
    [applyCardTransforms, startLoop]
  );

  // Sync paused state with loaderActive/visible without cancelling an active takeOver loop
  useEffect(() => {
    if (loaderActive || !visible) {
      isPausedRef.current = true;
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      if (loaderActive) {
        rotationRef.current = 0;
        velocityRef.current = 0;
        targetRotationRef.current = null;
        hoveredIdxRef.current = null;
        focusedIdxRef.current = null;
      }
    } else {
      isPausedRef.current = false;
      startLoop();
    }
  }, [loaderActive, visible, startLoop]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
    };
  }, []);

  // Wheel / trackpad rotation (horizontal steals event cleanly; vertical scrolls page + gentle nudge)
  useEffect(() => {
    const wrap = stageWrapRef.current;
    if (!wrap || !visible) return undefined;

    const onWheel = (e) => {
      if (loaderActive) return;

      const isHorizontal =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;

      if (isHorizontal) {
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        targetRotationRef.current = null;
        velocityRef.current -= delta * GALLERY_CONFIG.wheelSensitivity;
      } else {
        targetRotationRef.current = null;
        velocityRef.current -= e.deltaY * GALLERY_CONFIG.wheelSensitivity * 0.32;
      }
    };

    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, [visible, loaderActive]);

  // Pointer drag (mouse & touch) + parallax + "View" bubble cursor tracking
  useEffect(() => {
    const onPointerMove = (e) => {
      const wrap = stageWrapRef.current;
      if (!wrap) return;

      const rect = wrap.getBoundingClientRect();
      bubbleStateRef.current.isTouch = e.pointerType === 'touch';

      // Update parallax & bubble coords when pointer moves over stage
      if (e.pointerType !== 'touch') {
        const relX = e.clientX - rect.left;
        const relY = e.clientY - rect.top;
        bubbleStateRef.current.x = relX;
        bubbleStateRef.current.y = relY;

        if (
          relX >= 0 &&
          relX <= rect.width &&
          relY >= 0 &&
          relY <= rect.height
        ) {
          parallaxRef.current.targetX = (relX / rect.width) * 2 - 1;
          parallaxRef.current.targetY = (relY / rect.height) * 2 - 1;
        }
      }

      const drag = dragRef.current;
      if (!drag.active || e.pointerId !== drag.pointerId) return;

      const dx = e.clientX - drag.lastX;
      const totalDx = Math.abs(e.clientX - drag.startX);
      const totalDy = Math.abs(e.clientY - drag.startY);
      drag.distance += Math.abs(dx);
      drag.lastX = e.clientX;

      if (!drag.dragging && drag.distance > 8 && totalDx >= totalDy) {
        drag.dragging = true;
        suppressClickRef.current = true;
        targetRotationRef.current = null;
      }

      if (drag.dragging) {
        const deltaAngle = dx * GALLERY_CONFIG.dragSensitivity;
        rotationRef.current += deltaAngle;
        velocityRef.current = deltaAngle * 0.85;
      }
    };

    const endDrag = (e) => {
      const drag = dragRef.current;
      if (!drag.active || (e.pointerId !== undefined && e.pointerId !== drag.pointerId)) {
        return;
      }
      const wasDragging = drag.dragging;
      drag.active = false;
      drag.dragging = false;
      drag.pointerId = null;

      if (wasDragging) {
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 40);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, []);

  // Keyboard ArrowLeft / ArrowRight rotation
  useEffect(() => {
    if (!visible || loaderActive) return undefined;

    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        targetRotationRef.current = null;
        velocityRef.current += 2.6;
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        targetRotationRef.current = null;
        velocityRef.current -= 2.6;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, loaderActive]);

  const handleStagePointerDown = (e) => {
    if (loaderActive || e.button > 0) return;
    const rect = stageWrapRef.current?.getBoundingClientRect();
    if (rect && e.pointerType !== 'touch') {
      bubbleStateRef.current.x = e.clientX - rect.left;
      bubbleStateRef.current.y = e.clientY - rect.top;
      bubbleStateRef.current.curX = bubbleStateRef.current.x;
      bubbleStateRef.current.curY = bubbleStateRef.current.y;
    }

    dragRef.current = {
      active: true,
      dragging: false,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      distance: 0,
      pointerId: e.pointerId,
    };
  };

  const handleStagePointerLeave = () => {
    parallaxRef.current.targetX = 0;
    parallaxRef.current.targetY = 0;
    hoveredIdxRef.current = null;
  };

  const handleCardFocus = (index) => {
    focusedIdxRef.current = index;
    const step = cards.length > 1 ? metrics.concaveSpanDeg / (cards.length - 1) : 0;
    const halfSpan = metrics.concaveSpanDeg / 2;
    const cycleDeg = Math.max(step * cards.length, metrics.concaveSpanDeg + 0.01);
    const halfCycle = cycleDeg / 2;
    const rawTheta = halfSpan - index * step + rotationRef.current;
    const wrappedTheta =
      ((((rawTheta + halfCycle) % cycleDeg) + cycleDeg) % cycleDeg) - halfCycle;

    if (Math.abs(wrappedTheta) > 28) {
      targetRotationRef.current = rotationRef.current - wrappedTheta;
    }
  };

  return (
    <div
      ref={stageWrapRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured design projects gallery. Drag, scroll, or use left and right arrow keys to rotate."
      onPointerDown={handleStagePointerDown}
      onPointerLeave={handleStagePointerLeave}
      className="relative z-20 flex h-full w-full cursor-grab items-center justify-center overflow-hidden select-none active:cursor-grabbing"
      style={{
        perspective: `${metrics.perspective}px`,
        opacity: visible ? 1 : 0,
        touchAction: 'pan-y',
      }}
    >
      {/* Parallax 3D Pivot */}
      <div
        ref={pivotRef}
        className="relative flex items-center justify-center will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          width: `${metrics.cardSize.width}px`,
          height: `${metrics.cardSize.height}px`,
        }}
      >
        {cards.map((item, index) => {
          const initialPose = getInfiniteConcaveCardPose(
            index,
            cards.length,
            metrics,
            0,
            0
          );
          return (
            <Link
              key={item.cardKey}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              to={`/work/${item.project.slug}`}
              aria-label={`${item.project.title} — ${item.project.category}`}
              tabIndex={loaderActive ? -1 : undefined}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onClick={(e) => {
                if (suppressClickRef.current) {
                  e.preventDefault();
                }
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') {
                  hoveredIdxRef.current = index;
                  const rect = stageWrapRef.current?.getBoundingClientRect();
                  if (rect) {
                    const bx = e.clientX - rect.left;
                    const by = e.clientY - rect.top;
                    bubbleStateRef.current.x = bx;
                    bubbleStateRef.current.y = by;
                    if (bubbleStateRef.current.scale < 0.05) {
                      bubbleStateRef.current.curX = bx;
                      bubbleStateRef.current.curY = by;
                    }
                  }
                }
              }}
              onPointerLeave={() => {
                if (hoveredIdxRef.current === index) {
                  hoveredIdxRef.current = null;
                }
              }}
              onFocus={() => handleCardFocus(index)}
              onBlur={() => {
                if (focusedIdxRef.current === index) {
                  focusedIdxRef.current = null;
                }
              }}
              className="group absolute inset-0 block overflow-hidden bg-bg-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--theme-focus-ring)]"
              style={{
                borderRadius: `${GALLERY_CONFIG.cardDimensions.borderRadiusPx}px`,
                transform: formatCardTransform(initialPose),
                willChange: 'transform, opacity',
              }}
            >
              <img
                src={item.project.cover.src}
                alt={item.project.cover.alt}
                width={item.project.cover.width}
                height={item.project.cover.height}
                loading={index < 8 ? 'eager' : 'lazy'}
                decoding="async"
                className="pointer-events-none h-full w-full object-contain"
                draggable={false}
              />
            </Link>
          );
        })}
      </div>

      {/* Floating cursor-following "View" bubble */}
      <div
        ref={bubbleRef}
        aria-hidden="true"
        className="label-mono pointer-events-none absolute top-0 left-0 z-30 rounded-full bg-ink px-3.5 py-1.5 text-[10px] text-bg shadow-sm will-change-transform"
        style={{
          opacity: 0,
          transform: 'translate3d(0, 0, 0) scale(0)',
        }}
      >
        View
      </div>
    </div>
  );
});

export default HeroGallery;
