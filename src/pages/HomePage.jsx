import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import AboutSection from '../components/AboutSection';
import ContactFooter from '../components/ContactFooter';
import DriftingPetals from '../components/DriftingPetals';
import HeroGallery from '../components/HeroGallery';
import Loader, { shouldSkipLoaderInSession } from '../components/Loader';
import ServicesSection from '../components/ServicesSection';
import SkyBackdrop from '../components/SkyBackdrop';
import WorkSection from '../components/WorkSection';
import { useTheme } from '../context/ThemeContext';
import { SITE_CONTENT } from '../data/content';

export default function HomePage({ lenisRef, onLoaderActiveChange }) {
  const { loaderVariant, replayCount, consumePendingReplay, clearPendingReplay } = useTheme();
  const visibleStats = SITE_CONTENT.hero.stats.filter((stat) => Boolean(stat.value));
  const heroSkyRef = useRef(null);
  const heroGalleryRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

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

  useEffect(() => {
    if (!loaderMounted) {
      lenisRef?.current?.start?.();
    } else {
      lenisRef?.current?.stop?.();
    }
  }, [loaderMounted, lenisRef]);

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

  const jumpToSection = useCallback(
    (sectionId, filterCategory = null) => {
      if (filterCategory) {
        setSelectedCategory(filterCategory);
      }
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
        <div className="border-b border-hairline bg-bg px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
          <div
            className="mx-auto flex max-w-7xl flex-col justify-between gap-8 transition-[opacity,transform] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] lg:flex-row lg:items-end"
            style={{
              opacity: contentRevealed ? 1 : 0,
              transform: contentRevealed
                ? 'translate3d(0, 0, 0)'
                : 'translate3d(0, 26px, 0)',
            }}
          >
            <h1 className="font-editorial max-w-3xl text-3xl text-ink sm:text-4xl lg:text-[2.75rem]">
              I design brands with strength and clarity, from strategy to shelf—across{' '}
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  jumpToSection('work', SITE_CONTENT.hero.links.brandIdentity.filter);
                }}
                className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent transition-colors"
              >
                {SITE_CONTENT.hero.links.brandIdentity.label}
              </a>{' '}
              and{' '}
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  jumpToSection('work', SITE_CONTENT.hero.links.packaging.filter);
                }}
                className="underline decoration-accent decoration-2 underline-offset-4 hover:text-accent transition-colors"
              >
                {SITE_CONTENT.hero.links.packaging.label}
              </a>
              . When you&apos;re ready,{' '}
              <a
                href={SITE_CONTENT.hero.links.contact.href}
                onClick={(e) => {
                  e.preventDefault();
                  jumpToSection('contact');
                }}
                className="italic underline decoration-accent decoration-2 underline-offset-4 hover:text-accent transition-colors"
              >
                {SITE_CONTENT.hero.links.contact.label}
              </a>
              .
            </h1>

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
