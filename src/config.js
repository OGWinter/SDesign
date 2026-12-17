// Central configuration for Shakti Studio portfolio.
// Tweak layout geometry, animation timings, loader variant, and theme colours here.

export const LOADER_VARIANT = 'arch'; // 'arch' | 'ring'
export const DEFAULT_THEME = 'blue'; // 'blue' | 'warm'
export const ENABLE_THEME_TOGGLE = true;
export const ENABLE_BG_COLOR_TOGGLE = true;
export const ENABLE_LOADER_TOGGLE = true;
export const ENABLE_NAV_LINKS_TOGGLE = true;
export const THEME_STORAGE_KEY = 'shakti_theme_preference';
export const BG_COLOR_STORAGE_KEY = 'shakti_bg_color_preference';
export const DEFAULT_BG_COLOR = 'default';
export const DEFAULT_SHOW_NAV_LINKS = true;
export const NAV_LINKS_STORAGE_KEY = 'shakti_nav_links_preference';
export const LOADER_VARIANT_STORAGE_KEY = 'shakti_loader_variant';

export const BG_COLORS = [
  { id: 'default', label: 'Default', hex: null },
  { id: 'peach', label: 'Warm Peach', hex: '#FBE4D6' },
  { id: 'sky', label: 'Soft Sky', hex: '#EAF1FF' },
  { id: 'ivory', label: 'Warm Ivory', hex: '#FAFAF8' },
  { id: 'white', label: 'Pure White', hex: '#FFFFFF' },
];

export const GALLERY_CONFIG = {
  cardCount: {
    desktop: 14,
    mobile: 9,
  },
  mobileBreakpoint: 768,
  cardDimensions: {
    width: 800,
    height: 1000,
    borderRadiusPx: 16,
  },
  displayCardSize: {
    desktop: { width: 216, height: 270 }, // Exact 4:5 aspect ratio (no crop)
    mobile: { width: 140, height: 175 },
  },
  perspective: {
    desktop: 1200,
    mobile: 950,
  },
  radius: {
    desktop: 1120,
    mobile: 560,
    archDesktop: 282,
    archMobile: 136,
    ringDesktop: 350,
    ringMobile: 180,
  },
  stageOffsetZ: {
    desktop: 580,
    mobile: 240,
  },
  concaveSpanDeg: {
    desktop: 148,
    mobile: 128,
  },
  tilt: {
    archTipBackDeg: 72,
    ringInitialTiltDeg: -60,
    ringSettledTiltDeg: -8,
    mouseParallaxDeg: 6,
    hoverScale: 1.08,
    hoverForwardZ: 64,
  },
  autoRotateSpeed: 0.09,
  dragSensitivity: 0.28,
  wheelSensitivity: 0.09,
  inertiaDamping: 0.92,
};

export const LOADER_TIMINGS = {
  minPreloadMs: 3500,
  totalDurationMs: 6000,
  reducedMotionFadeMs: 1000,
  playOnReload: true,
  sessionStorageKey: 'shakti_loader_seen',
  arch: {
    firstCardDropEnd: 1.0,
    fanCompleteEnd: 3.0,
    skyAndTipEnd: 4.0,
    settleEnd: 6.0,
  },
  ring: {
    tumbleEnd: 1.5,
    orbitRingEnd: 4.0,
    skyAndTiltEnd: 4.8,
    settleEnd: 6.0,
  },
};

export const SKY_THEMES = {
  blue: {
    id: 'blue',
    label: 'Blue & White',
    top: '#4C8DF6',
    mid: '#7DB3FF',
    bottom: '#EAF1FF',
    cloud: '#FFFFFF',
    petals: ['#FFFFFF', '#DCE6F8', '#EAF1FF'],
    optionalImage: '/sky.webp',
  },
  warm: {
    id: 'warm',
    label: 'Warm Editorial',
    top: '#7DB3FF',
    mid: '#BFD9FC',
    bottom: '#FFD9B8',
    cloud: '#FFFDF9',
    petals: ['#FFFDF9', '#FFE8D4', '#EAF1FF'],
    optionalImage: '/sky.webp',
  },
};

export const HAS_OPTIONAL_SKY_IMAGE =
  typeof __HAS_SKY_WEBP__ !== 'undefined' ? __HAS_SKY_WEBP__ : false;

export const NAV_CONFIG = {
  hideThresholdPx: 8,
};
