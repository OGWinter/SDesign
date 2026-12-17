import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AboutSection from '../components/AboutSection';
import ContactFooter from '../components/ContactFooter';
import DriftingPetals from '../components/DriftingPetals';
import HeroGallery from '../components/HeroGallery';
import Loader from '../components/Loader';
import ServicesSection from '../components/ServicesSection';
import SkyBackdrop from '../components/SkyBackdrop';
import WorkSection from '../components/WorkSection';
import { useTheme } from '../context/ThemeContext';
import { SITE_CONTENT } from '../data/content';
import { shouldSkipLoaderInSession } from '../utils/loaderChoreography';

export default function HomePage({
  lenisRef,
  onLoaderActiveChange,
  onLoaderMountedChange,
}) {
  const { loaderVariant, replayCount, consumePendingReplay, clearPendingReplay } = useTheme();
  const visibleStats = SITE_CONTENT.hero.stats.filter((stat) => Boolean(stat.value));
  const heroSkyRef = useRef(null);
  const heroGalleryRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statementView, setStatementView] = useState('spotlight'); // 'spotlight' | 'older'

  const [showLoader, setShowLoader] = useState(
    () => consumePendingReplay() || !shouldSkipLoaderInSession()
  );
  const [loaderMounted, setLoaderMounted] = useState(
    () => consumePendingReplay() || !shouldSkipLoaderInSession()
  );
  const [heroVisible, setHeroVisible] = useState(
    () => consumePendingReplay() || !shouldSkipLoaderInSession()
  );
  const [contentRevealed, setContentRevealed] = useState(false);
  const unmountTimerRef = useRef(null);

  useLayoutEffect(() => {
    if (consumePendingReplay()) {
      clearTimeout(unmountTimerRef.current);
      if (lenisRef?.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
      setLoaderMounted(true);
      setShowLoader(true);
      setHeroVisible(true);
      setContentRevealed(false);
    }
  }, [replayCount, consumePendingReplay, lenisRef]);

  useEffect(() => {
    return () => clearTimeout(unmountTimerRef.current);
  }, []);

  // Guarantee reload with active Loader starts cleanly at scrollY=0 before heroSkyRef is measured
  useLayoutEffect(() => {
    if (showLoader && !window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, [showLoader]);

  useEffect(() => {
    onLoaderActiveChange?.(showLoader && !contentRevealed);
  }, [showLoader, contentRevealed, onLoaderActiveChange]);

  useEffect(() => {
    if (!showLoader) {
      const raf = requestAnimationFrame(() => {
        setHeroVisible(true);
        setContentRevealed(true);
      });
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [showLoader]);

  // Prevent scroll wheel/touch/Lenis scrolling beneath the active Loader without shifting scrollbar gutter
  useEffect(() => {
    onLoaderMountedChange?.(loaderMounted);
    if (!loaderMounted) {
      lenisRef?.current?.start?.();
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(raf);
    }
    lenisRef?.current?.stop?.();
    const blockScroll = (e) => e.preventDefault();
    window.addEventListener('wheel', blockScroll, { passive: false });
    window.addEventListener('touchmove', blockScroll, { passive: false });
    return () => {
      window.removeEventListener('wheel', blockScroll);
      window.removeEventListener('touchmove', blockScroll);
    };
  }, [loaderMounted, lenisRef, onLoaderMountedChange]);

  // Keep ScrollTrigger coordinates accurate after toggling Spotlight/Older hero band
  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [statementView]);

  const handleRevealContent = useCallback(() => {
    setContentRevealed(true);
  }, []);

  const handleImperativeHandoff = useCallback((handoff) => {
    heroGalleryRef.current?.takeOver(handoff);
  }, []);

  const handleLoaderComplete = useCallback(
    () => {
      clearPendingReplay();
      setShowLoader(false);
      setHeroVisible(true);
      setContentRevealed(true);
      // Defer DOM removal of the hidden loader & Lenis restart slightly so the first
      // HeroGallery animation frames run completely uninterrupted with zero GC/commit spike.
      clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = setTimeout(() => {
        setLoaderMounted(false);
        lenisRef?.current?.start?.();
      }, 180);
    },
    [clearPendingReplay, lenisRef]
  );

  const scrollToSection = useCallback(
    (sectionId) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (lenisRef?.current && !prefersReduced) {
        lenisRef.current.scrollTo(target, { offset: -24 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    },
    [lenisRef]
  );

  return (
    <>
      <main>
        {loaderMounted && (
        <Loader
          key={`loader-${loaderVariant}-${replayCount}`}
          variantOverride={loaderVariant}
          onRevealContent={handleRevealContent}
          onImperativeHandoff={handleImperativeHandoff}
          onComplete={handleLoaderComplete}
          heroSkyRef={heroSkyRef}
        />
      )}

      {/* Hero Stage (Loader lands directly into this sky + interactive concave 3D gallery) */}
      <section
        id="hero"
        aria-label="Portfolio hero"
        className="transition-opacity duration-700 ease-out"
        style={{ opacity: heroVisible ? 1 : 0 }}
      >
        <div
          id="hero-sky"
          ref={heroSkyRef}
          className="relative flex h-[70vh] min-h-[520px] max-h-[820px] items-center justify-center overflow-hidden"
        >
          <SkyBackdrop />
          <DriftingPetals active />
          <HeroGallery
            ref={heroGalleryRef}
            visible
            loaderActive={showLoader}
          />
        </div>

        {/* Hero Statement Band */}
        <div
          className={[
            'relative overflow-hidden border-b border-hairline bg-bg px-4 sm:px-6 lg:px-10',
            statementView === 'spotlight'
              ? 'py-14 sm:py-20 lg:py-24'
              : 'py-10 sm:py-14',
          ].join(' ')}
        >
          {statementView === 'spotlight' && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full border-[24px] border-[#FA7F50] sm:-top-14 sm:-right-14 sm:h-56 sm:w-56 sm:border-[32px]"
            />
          )}

          <div
            className="relative z-10 mx-auto flex max-w-7xl flex-col justify-between gap-8 transition-[opacity,transform] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] lg:flex-row lg:items-end"
            style={{
              opacity: contentRevealed ? 1 : 0,
              transform: contentRevealed
                ? 'translate3d(0, 0, 0)'
                : 'translate3d(0, 26px, 0)',
            }}
          >
            <div>
              <h1
                className={
                  statementView === 'spotlight'
                    ? 'max-w-2xl text-4xl font-normal leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[4rem]'
                    : 'font-editorial max-w-2xl text-3xl text-ink sm:text-4xl lg:text-[2.75rem]'
                }
              >
                <span className="font-bold italic">
                  {SITE_CONTENT.hero.statement.leadBoldItalic}
                </span>
                {SITE_CONTENT.hero.statement.middle}
                <span className="font-bold italic">
                  {SITE_CONTENT.hero.statement.accentBoldItalic}
                </span>
                {SITE_CONTENT.hero.statement.suffix}
              </h1>

              {statementView === 'spotlight' && (
                <>
                  <p className="mt-6 max-w-md text-sm leading-relaxed text-ink/80 sm:text-[15px]">
                    {SITE_CONTENT.hero.subcopy}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href={`#${SITE_CONTENT.hero.ctas.primary.sectionId}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(SITE_CONTENT.hero.ctas.primary.sectionId);
                      }}
                      className="inline-flex items-center rounded-full bg-ink px-6 py-3 text-xs font-semibold text-bg transition-transform hover:-translate-y-0.5"
                    >
                      {SITE_CONTENT.hero.ctas.primary.label}
                    </a>
                    <a
                      href={`#${SITE_CONTENT.hero.ctas.secondary.sectionId}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(SITE_CONTENT.hero.ctas.secondary.sectionId);
                      }}
                      className="inline-flex items-center rounded-full border border-ink/40 px-6 py-3 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-ink/5"
                    >
                      {SITE_CONTENT.hero.ctas.secondary.label}
                    </a>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col items-start gap-6 lg:items-end">
              {visibleStats.length > 0 && (
                <dl className="flex flex-wrap gap-8">
                  {visibleStats.map((stat) => (
                    <div key={stat.label}>
                      <dt className="label-mono text-[11px] text-muted">{stat.label}</dt>
                      <dd className="mt-1 text-xl font-medium text-ink">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <div
                role="group"
                aria-label="Hero statement style toggle"
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-bg-soft p-1"
              >
                {[
                  { id: 'spotlight', label: 'Spotlight' },
                  { id: 'older', label: 'Older' },
                ].map((option) => {
                  const active = statementView === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatementView(option.id)}
                      className={[
                        'label-mono cursor-pointer rounded-full px-3 py-1.5 text-[10px] transition-colors',
                        active
                          ? 'bg-chip-active-bg text-chip-active-text'
                          : 'text-ink hover:bg-chip-bg',
                      ].join(' ')}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Selected Work Section */}
      <WorkSection
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        contentRevealed={contentRevealed}
      />

      {/* Services & Process */}
      <ServicesSection />

      {/* About */}
      <AboutSection />
      </main>

      {/* Contact & Footer */}
      <ContactFooter lenisRef={lenisRef} />
    </>
  );
}
