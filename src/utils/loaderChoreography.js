import { GALLERY_CONFIG, LOADER_TIMINGS } from '../config';
import {
  clamp,
  getArchRingPose,
  getArchSlotAngleDeg,
  getInfiniteConcaveCardPose,
  lerp,
  shortestAngleLerp,
} from './galleryLayout';

const DEG_TO_RAD = Math.PI / 180;
const DRIFT_RAMP_START_SEC = 4.35;
const DRIFT_RAMP_END_SEC = 5.25;

let hasCompletedLoaderInPage = false;

export function markLoaderCompletedInPage() {
  hasCompletedLoaderInPage = true;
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

function easeOutCubic(t) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutQuart(t) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 4);
}

function smootherstep(t) {
  const c = clamp(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Smoothly ramps drift from 0 -> GALLERY_CONFIG.autoRotateSpeed * 60 deg/s between
 * 4.35s and 5.25s, then cruises at exact constant idle speed through 6.0s so there
 * is zero acceleration or deceleration seam when HeroGallery takes over.
 */
export function getLoaderDriftDeg(tSec) {
  if (tSec <= DRIFT_RAMP_START_SEC) return 0;
  const vTarget = GALLERY_CONFIG.autoRotateSpeed * 60;
  const rampDur = DRIFT_RAMP_END_SEC - DRIFT_RAMP_START_SEC;

  if (tSec <= DRIFT_RAMP_END_SEC) {
    const u = (tSec - DRIFT_RAMP_START_SEC) / rampDur;
    return 0.5 * vTarget * rampDur * u * u;
  }

  const rampDist = 0.5 * vTarget * rampDur;
  return rampDist + vTarget * (tSec - DRIFT_RAMP_END_SEC);
}

/**
 * Smoothly blends every property between two 3D card poses.
 */
function blendPoses(fromPose, toPose, t) {
  const k = clamp(t, 0, 1);
  return {
    x: lerp(fromPose.x, toPose.x, k),
    y: lerp(fromPose.y, toPose.y, k),
    z: lerp(fromPose.z, toPose.z, k),
    rx: shortestAngleLerp(fromPose.rx, toPose.rx, k),
    ry: shortestAngleLerp(fromPose.ry, toPose.ry, k),
    rz: lerp(fromPose.rz, toPose.rz, k),
    scale: lerp(fromPose.scale, toPose.scale, k),
    opacity: lerp(fromPose.opacity, toPose.opacity, k),
  };
}

/**
 * Variant A ("arch") continuous 3D choreography (0..6s):
 *  - 0..1s: Lead card glides down to center with trailing streak lines
 *  - 0.88..3.05s: Lead card lifts into crown while cards fan cleanly into tangential ring (with late stragglers)
 *  - 2.9..6.0s: Overlapping tip-back (rotateX) + continuous settle into drifting hero concave gallery
 */
export function computeArchCardPose({
  index,
  total,
  tSec,
  metrics,
  viewportHeight,
  heroDeltaY,
}) {
  const leadIndex = Math.floor(total / 2);
  const driftDeg = getLoaderDriftDeg(tSec);
  const settledPose = getInfiniteConcaveCardPose(index, total, metrics, driftDeg, 0);
  const finalHeroPose = { ...settledPose, y: settledPose.y + heroDeltaY };
  const archScale = metrics.isMobile ? 0.56 : 0.54;
  const ringPose = getArchRingPose(index, total, metrics.archRadius, archScale);

  const distFromCenter = Math.abs(index - leadIndex);
  const isStraggler = distFromCenter >= Math.floor(total / 2) - 1;
  const maxDist = Math.max(1, Math.ceil(total / 2));
  const normOrder = distFromCenter / maxDist;

  // Step 1: Compute continuous Arch-Ring build pose (t = 0..3.1s)
  let archPose;
  if (index === leadIndex) {
    const dropP = easeOutQuart(tSec / 0.96);
    const liftP = smootherstep((tSec - 0.88) / 1.05);
    const dropY = lerp(-viewportHeight * 0.62, 0, dropP);
    const dropZ = lerp(36, 0, dropP);
    const dropScale = lerp(archScale + 0.08, archScale + 0.02, dropP);

    archPose = {
      x: lerp(0, ringPose.x, liftP),
      y: lerp(dropY, ringPose.y, liftP),
      z: lerp(dropZ, 0, liftP),
      rx: 0,
      ry: 0,
      rz: lerp(0, ringPose.rz, liftP),
      scale: lerp(dropScale, ringPose.scale, liftP),
      opacity: clamp(tSec / 0.22, 0, 1),
    };
  } else {
    const startSec = isStraggler
      ? 2.0 + (index % 2) * 0.18
      : 1.02 + normOrder * 1.12;
    const durSec = isStraggler ? 0.96 : 0.78;
    const p = easeOutQuart((tSec - startSec) / durSec);

    if (p <= 0) {
      return {
        x: 0,
        y: -viewportHeight * 0.64,
        z: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        scale: archScale * 0.9,
        opacity: 0,
      };
    }

    const dropStartY = -viewportHeight * 0.56;
    const dropStartX = ringPose.x * 0.32;
    const stragglerTilt = isStraggler ? (index < leadIndex ? -18 : 18) * (1 - p) : 0;

    archPose = {
      x: lerp(dropStartX, ringPose.x, p),
      y: lerp(dropStartY, ringPose.y, p),
      z: lerp(24, 0, p),
      rx: 0,
      ry: 0,
      rz: lerp(ringPose.rz * 0.22, ringPose.rz, p) + stragglerTilt,
      scale: lerp(archScale * 0.9, ringPose.scale, p),
      opacity: clamp(p * 2.4, 0, 1),
    };
  }

  if (tSec <= 2.9) {
    return archPose;
  }

  // Step 2: Tip-back in 3D (2.9..4.35s) overlapping smoothly with final concave settle (3.65..6.0s)
  const tipP = smootherstep((tSec - 2.9) / 1.45);
  const angleDeg = getArchSlotAngleDeg(index, total);
  const archR = metrics.archRadius;
  const tipAngleRad = GALLERY_CONFIG.tilt.archTipBackDeg * tipP * DEG_TO_RAD;

  const rawX = archR * Math.sin(angleDeg * DEG_TO_RAD);
  const rawY = -archR * Math.cos(angleDeg * DEG_TO_RAD);
  const tippedPose = {
    x: lerp(rawX, finalHeroPose.x * 0.88, tipP),
    y: lerp(archPose.y, rawY * Math.cos(tipAngleRad) * 0.42 + heroDeltaY * 0.35, tipP),
    z: lerp(0, -Math.abs(rawY) * Math.sin(tipAngleRad) * 0.45 + finalHeroPose.z * 0.55, tipP),
    rx: GALLERY_CONFIG.tilt.archTipBackDeg * 0.26 * Math.sin(tipP * Math.PI),
    ry: shortestAngleLerp(0, finalHeroPose.ry * 0.82, tipP),
    rz: lerp(archPose.rz, 0, tipP),
    scale: lerp(archPose.scale, 0.84, tipP),
    opacity: 1,
  };

  // Continuous settle completes smoothly at 5.35s while constant drift carries cleanly through 6.0s
  const settleP = easeOutCubic((tSec - 3.55) / 1.8);
  return blendPoses(tippedPose, finalHeroPose, settleP);
}

/**
 * Variant B ("ring") continuous 3D choreography (0..6s):
 *  - 0..1.5s: Lead cards tumble organically in 3D at center
 *  - 1.4..4.2s: Cards orbit smoothly outward into tilted -60deg cylinder while rotating gently
 *  - 3.95..4.95s: Sky fades in; cylinder tilt eases smoothly from -60deg -> -8deg
 *  - 4.45..6.0s: Overlapping continuous glide from cylinder wall into drifting hero concave gallery
 */
export function computeRingCardPose({
  index,
  total,
  tSec,
  metrics,
  heroDeltaY,
}) {
  const driftDeg = getLoaderDriftDeg(tSec);
  const settledPose = getInfiniteConcaveCardPose(index, total, metrics, driftDeg, 0);
  const finalHeroPose = { ...settledPose, y: settledPose.y + heroDeltaY };
  const ringR = metrics.ringRadius;
  const pivotZ = -ringR * 1.12;

  const seedA = ((index * 73) % 19) - 9;
  const seedB = ((index * 47) % 17) - 8;
  const initialCount = Math.min(5, total);
  const isInitialTumbleCard = index < initialCount;

  // Smooth continuous spin that decelerates smoothly into the target idle drift
  const activeSpinT = clamp(tSec - 1.35, 0, 4.4);
  const decelFactor = tSec <= 4.0 ? 1 : 1 - 0.48 * smootherstep((tSec - 4.0) / 1.8);
  const spinDeg = activeSpinT * 26 * decelFactor;
  const thetaRingDeg = index * (360 / total) + spinDeg;
  const thetaRingRad = thetaRingDeg * DEG_TO_RAD;

  // Tilt eases smoothly -60deg -> -8deg across 3.95..4.95s
  const tiltProgress = smootherstep((tSec - 3.95) / 1.0);
  const ringTiltDeg = lerp(
    GALLERY_CONFIG.tilt.ringInitialTiltDeg,
    GALLERY_CONFIG.tilt.ringSettledTiltDeg,
    tiltProgress
  );
  const ringTiltRad = ringTiltDeg * DEG_TO_RAD;

  // Tilted cylinder coordinates
  const cylX = ringR * Math.sin(thetaRingRad);
  const cylZLocal = ringR * Math.cos(thetaRingRad);
  const cylY = -cylZLocal * Math.sin(ringTiltRad);
  const cylZ = cylZLocal * Math.cos(ringTiltRad) + pivotZ;

  // Far wall dims gently and recovers cleanly before settle
  const backness = clamp((-cylZLocal / ringR + 1) / 2, 0, 1);
  const backDimFade = 1 - smootherstep((tSec - 4.55) / 0.85);
  const ringOpacity = lerp(1.0, 0.72, backness * backDimFade);

  // Tumble pose (continuous through t = 1.65s for seamless handoff into orbit)
  const tumbleT = clamp(tSec / 1.65, 0, 1);
  const tumbleEase = easeOutCubic(tumbleT);
  const tumblePose = {
    x: seedA * 6 * (1 - tumbleEase * 0.25),
    y: seedB * 5 * (1 - tumbleEase * 0.25),
    z: (index - 2) * 24,
    rx: tumbleEase * (220 + index * 42) * (index % 2 === 0 ? 1 : -1),
    ry: tumbleEase * (300 + index * 56),
    rz: tumbleEase * (110 + seedA * 9),
    scale: 0.52,
    opacity: isInitialTumbleCard ? clamp((tSec - index * 0.11) / 0.35, 0, 1) : 0,
  };

  if (tSec <= 1.38) {
    return tumblePose;
  }

  // Orbit outward seamlessly from tumblePose into tilted ringPose
  const joinDelay = isInitialTumbleCard
    ? (index / initialCount) * 0.25
    : 0.25 + ((index - initialCount) / Math.max(1, total - initialCount)) * 1.25;
  const orbitP = smootherstep((tSec - (1.38 + joinDelay)) / 1.18);

  const ringPose = {
    x: cylX,
    y: cylY,
    z: cylZ,
    rx: ringTiltDeg,
    ry: thetaRingDeg,
    rz: 0,
    scale: 0.62,
    opacity: ringOpacity,
  };

  const orbitedPose = isInitialTumbleCard
    ? blendPoses(tumblePose, ringPose, orbitP)
    : blendPoses(
        {
          x: seedA * 10,
          y: seedB * 8,
          z: pivotZ * 0.25,
          rx: 65,
          ry: thetaRingDeg - 70,
          rz: seedA * 6,
          scale: 0.45,
          opacity: 0,
        },
        ringPose,
        orbitP
      );

  if (tSec <= 4.45) {
    return orbitedPose;
  }

  // Continuous settle completes smoothly at 5.4s while constant drift carries cleanly through 6.0s
  const settleP = easeOutCubic((tSec - 4.35) / 1.05);
  return blendPoses(orbitedPose, finalHeroPose, settleP);
}
