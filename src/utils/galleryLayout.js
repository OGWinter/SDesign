import { GALLERY_CONFIG } from '../config';

const DEG_TO_RAD = Math.PI / 180;

export function getResponsiveGalleryMetrics(viewportWidth) {
  const isMobile = viewportWidth < GALLERY_CONFIG.mobileBreakpoint;
  return {
    isMobile,
    cardCount: isMobile
      ? GALLERY_CONFIG.cardCount.mobile
      : GALLERY_CONFIG.cardCount.desktop,
    cardSize: isMobile
      ? GALLERY_CONFIG.displayCardSize.mobile
      : GALLERY_CONFIG.displayCardSize.desktop,
    perspective: isMobile
      ? GALLERY_CONFIG.perspective.mobile
      : GALLERY_CONFIG.perspective.desktop,
    heroRadius: isMobile
      ? GALLERY_CONFIG.radius.mobile
      : GALLERY_CONFIG.radius.desktop,
    archRadius: isMobile
      ? GALLERY_CONFIG.radius.archMobile
      : GALLERY_CONFIG.radius.archDesktop,
    ringRadius: isMobile
      ? GALLERY_CONFIG.radius.ringMobile
      : GALLERY_CONFIG.radius.ringDesktop,
    stageOffsetZ: isMobile
      ? GALLERY_CONFIG.stageOffsetZ.mobile
      : GALLERY_CONFIG.stageOffsetZ.desktop,
    concaveSpanDeg: isMobile
      ? GALLERY_CONFIG.concaveSpanDeg.mobile
      : GALLERY_CONFIG.concaveSpanDeg.desktop,
  };
}

/**
 * Computes the settled concave 3D pose for slot `index` out of `total` cards.
 * Center cards sit deeper (-Z) and flatter; side cards sweep closer (+Z) and tilt inward.
 */
export function getConcaveCardPose(index, total, metrics, rotationOffsetDeg = 0) {
  const halfSpan = metrics.concaveSpanDeg / 2;
  const step = total > 1 ? metrics.concaveSpanDeg / (total - 1) : 0;
  // Positive rotateY maps -Z toward -X (left), negative rotateY toward +X (right)
  const thetaDeg = halfSpan - index * step + rotationOffsetDeg;
  const thetaRad = thetaDeg * DEG_TO_RAD;
  const r = metrics.heroRadius;

  return {
    x: -r * Math.sin(thetaRad),
    y: 0,
    z: -r * Math.cos(thetaRad) + metrics.stageOffsetZ,
    rx: 0,
    ry: thetaDeg,
    rz: 0,
    scale: 1,
    opacity: 1,
  };
}

/**
 * Maps left-to-right hero slot index `0..total-1` onto the Variant A circle
 * so the middle card crowns the top (0deg), left cards fan CCW, right cards fan CW.
 */
export function getArchSlotAngleDeg(index, total) {
  const centerIndex = (total - 1) / 2;
  const offsetFromCenter = index - centerIndex;
  const step = 360 / total;
  return offsetFromCenter * step;
}

/**
 * Computes Variant A card pose on the tangent circle.
 */
export function getArchRingPose(index, total, archRadius, cardScale = 0.82) {
  const angleDeg = getArchSlotAngleDeg(index, total);
  const rad = angleDeg * DEG_TO_RAD;
  return {
    x: archRadius * Math.sin(rad),
    y: -archRadius * Math.cos(rad),
    z: 0,
    rx: 0,
    ry: 0,
    rz: angleDeg,
    scale: cardScale,
    opacity: 1,
  };
}

/**
 * Computes an infinite wrap-around concave 3D pose for interactive rotation,
 * identical to getConcaveCardPose when rotationOffsetDeg === 0 and hoverWeight === 0.
 */
export function getInfiniteConcaveCardPose(
  index,
  total,
  metrics,
  rotationOffsetDeg = 0,
  hoverWeight = 0
) {
  const step = total > 1 ? metrics.concaveSpanDeg / (total - 1) : 0;
  const halfSpan = metrics.concaveSpanDeg / 2;
  const cycleDeg = Math.max(step * total, metrics.concaveSpanDeg + 0.01);
  const halfCycle = cycleDeg / 2;

  const rawTheta = halfSpan - index * step + rotationOffsetDeg;
  // Wrap cleanly into [-halfCycle, +halfCycle)
  const wrappedTheta = ((((rawTheta + halfCycle) % cycleDeg) + cycleDeg) % cycleDeg) - halfCycle;
  const thetaRad = wrappedTheta * DEG_TO_RAD;

  const forwardZ = GALLERY_CONFIG.tilt.hoverForwardZ * hoverWeight;
  const effectiveRadius = Math.max(120, metrics.heroRadius - forwardZ);
  const scale = lerp(1, GALLERY_CONFIG.tilt.hoverScale, hoverWeight);

  // Smooth fade only in the narrow wing margin beyond halfSpan so wrapping is invisible
  const absTheta = Math.abs(wrappedTheta);
  const wingFadeMargin = Math.max(2, halfCycle - halfSpan);
  const opacity =
    absTheta <= halfSpan
      ? 1
      : clamp(1 - (absTheta - halfSpan) / wingFadeMargin, 0, 1);

  return {
    x: -effectiveRadius * Math.sin(thetaRad),
    y: -6 * hoverWeight,
    z: -effectiveRadius * Math.cos(thetaRad) + metrics.stageOffsetZ,
    rx: 0,
    ry: wrappedTheta,
    rz: 0,
    scale,
    opacity,
  };
}

/**
 * Formats a 3D pose into a GPU-only CSS transform string.
 */
export function formatCardTransform(pose) {
  return `translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, ${pose.z.toFixed(2)}px) rotateY(${pose.ry.toFixed(2)}deg) rotateX(${pose.rx.toFixed(2)}deg) rotateZ(${pose.rz.toFixed(2)}deg) scale(${pose.scale.toFixed(4)})`;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function shortestAngleLerp(fromDeg, toDeg, t) {
  const diff = ((((toDeg - fromDeg + 180) % 360) + 360) % 360) - 180;
  return fromDeg + diff * t;
}
