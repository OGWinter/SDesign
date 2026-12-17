import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, SITE_CONTENT } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

const FILTER_LABELS_WORLDS = {
  All: 'All work',
  'Brand Strategy': 'Brand strategy',
  'Brand Identity': 'Brand identity',
  'Logo Design': 'Logo design',
  'Packaging Design': 'Packaging',
};

/**
 * Clean 4:3 geometric emblem thumbnails used in the "Brand Worlds" showcase grid
 * so each project reads as a minimal editorial brand specimen without baked text labels.
 */
function WorldArtwork({ index }) {
  const slot = index % 8;

  if (slot === 0) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#E6EEFE" />
        <circle cx="200" cy="150" r="64" fill="none" stroke="#1847D6" strokeWidth="36" />
      </svg>
    );
  }
  if (slot === 1) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#FA7F50" />
        <path d="M96 196 A104 104 0 0 1 304 196 Z" fill="#FFFDF8" />
        <rect x="96" y="196" width="208" height="26" fill="#0B1942" />
      </svg>
    );
  }
  if (slot === 2) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#77AEFC" />
        <rect x="132" y="82" width="38" height="38" rx="8" fill="#FFFFFF" />
        <rect x="181" y="82" width="38" height="38" rx="8" fill="#0B1942" />
        <rect x="230" y="82" width="38" height="38" rx="8" fill="#FFFFFF" />
        <rect x="132" y="131" width="38" height="38" rx="8" fill="#0B1942" />
        <rect x="181" y="131" width="38" height="38" rx="8" fill="#FFFFFF" />
        <rect x="230" y="131" width="38" height="38" rx="8" fill="#0B1942" />
        <rect x="132" y="180" width="38" height="38" rx="8" fill="#FFFFFF" />
        <rect x="181" y="180" width="38" height="38" rx="8" fill="#FFFFFF" />
        <rect x="230" y="180" width="38" height="38" rx="8" fill="#0B1942" />
      </svg>
    );
  }
  if (slot === 3) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#1748D8" />
        <rect
          x="166"
          y="66"
          width="68"
          height="168"
          rx="34"
          fill="none"
          stroke="#9FC4FD"
          strokeWidth="26"
        />
      </svg>
    );
  }
  if (slot === 4) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#0B1942" />
        <circle cx="200" cy="150" r="68" fill="none" stroke="#78AEFB" strokeWidth="10" />
        <circle cx="200" cy="150" r="18" fill="#FA7F50" />
      </svg>
    );
  }
  if (slot === 5) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#F2F6FC" />
        <rect x="76" y="72" width="122" height="156" fill="#1748D8" />
        <circle cx="272" cy="150" r="66" fill="#FA7F50" />
      </svg>
    );
  }
  if (slot === 6) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#5295F7" />
        <rect x="132" y="64" width="144" height="182" rx="18" fill="#1D5BE0" />
        <rect x="122" y="54" width="144" height="182" rx="18" fill="#F7FAFF" />
        <line x1="122" y1="112" x2="266" y2="112" stroke="#D5E3FC" strokeWidth="3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="300" fill="#DCE6FA" />
      <rect x="0" y="114" width="400" height="72" fill="#1847D6" />
      <circle cx="200" cy="150" r="46" fill="#FDF3EA" />
    </svg>
  );
}

function ViewStyleToggle({ workView, onChange }) {
  return (
    <div
      role="group"
      aria-label="Work grid style toggle"
      className="inline-flex items-center gap-1 rounded-full border border-hairline bg-bg-soft p-1"
    >
      {[
        { id: 'worlds', label: 'Worlds' },
        { id: 'older', label: 'Older' },
      ].map((option) => {
        const active = workView === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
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
  );
}

export default function WorkSection({
  selectedCategory,
  onSelectCategory,
  contentRevealed = true,
}) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const hasAnimatedInitialRef = useRef(false);
  const prevCategoryRef = useRef(selectedCategory);
  const [workView, setWorkView] = useState('worlds'); // 'worlds' | 'older'
  const prevViewRef = useRef(workView);

  const filteredProjects =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedCategory);

  // Staggered GSAP ScrollTrigger reveal on initial scroll, plus crisp re-stagger on filter or view switch
  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return undefined;

    const cards = Array.from(gridEl.querySelectorAll('[data-work-card]'));
    if (cards.length === 0) return undefined;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      gsap.set(cards, { opacity: 1, y: 0, clearProps: 'transform' });
      hasAnimatedInitialRef.current = true;
      prevCategoryRef.current = selectedCategory;
      prevViewRef.current = workView;
      ScrollTrigger.refresh();
      return undefined;
    }

    const isFilterOrViewSwitch =
      prevCategoryRef.current !== selectedCategory ||
      prevViewRef.current !== workView;
    prevCategoryRef.current = selectedCategory;
    prevViewRef.current = workView;

    const ctx = gsap.context(() => {
      if (isFilterOrViewSwitch || hasAnimatedInitialRef.current) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
        ScrollTrigger.refresh();
        return;
      }

      gsap.fromTo(
        cards,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridEl,
            start: 'top 90%',
            once: true,
            onEnter: () => {
              hasAnimatedInitialRef.current = true;
            },
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [selectedCategory, filteredProjects.length, workView]);

  const handleStartProject = (event) => {
    event.preventDefault();
    const target = document.getElementById('contact');
    if (!target) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const countLabel =
    selectedCategory === 'All'
      ? `${String(filteredProjects.length).padStart(2, '0')} Projects`
      : `${String(filteredProjects.length).padStart(2, '0')} of ${String(
          PROJECTS.length
        ).padStart(2, '0')}`;

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="mx-auto max-w-7xl px-4 py-16 transition-[opacity,transform] duration-[1000ms] delay-100 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 sm:py-24 lg:px-10"
      style={{
        opacity: contentRevealed ? 1 : 0,
        transform: contentRevealed
          ? 'translate3d(0, 0, 0)'
          : 'translate3d(0, 20px, 0)',
      }}
    >
      {workView === 'worlds' ? (
        /* NEW: Brand Worlds Bento Showcase Layout */
        <>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
            <h2
              id="work-heading"
              className="text-5xl font-extrabold leading-[0.95] tracking-[-0.04em] text-ink sm:text-6xl lg:text-[4.25rem]"
            >
              <span className="block">Brand</span>
              <span className="block">Worlds</span>
            </h2>

            <div className="max-w-sm lg:pt-1">
              <p className="text-base font-semibold leading-snug text-ink sm:text-lg">
                {SITE_CONTENT.work.worldsHeadlineLead}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-muted sm:text-[13px]">
                {SITE_CONTENT.work.worldsIntro}
              </p>
            </div>
          </div>

          {/* Filter Pills + New/Older Layout Toggle */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Filter projects by service"
              className="flex flex-wrap gap-2"
            >
              {SITE_CONTENT.work.filters.map((category) => {
                const isActive = selectedCategory === category;
                const label = FILTER_LABELS_WORLDS[category] || category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectCategory(category)}
                    className={[
                      'cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-colors',
                      isActive
                        ? 'border-chip-active-bg bg-chip-active-bg text-chip-active-text'
                        : 'border-accent/40 bg-transparent text-ink hover:border-accent hover:bg-chip-bg/50',
                    ].join(' ')}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <ViewStyleToggle workView={workView} onChange={setWorkView} />
          </div>

          {/* 3-Column Bento Grid + 9th Dark CTA Card */}
          <div
            ref={gridRef}
            className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProjects.map((project) => {
              const rawIndex = PROJECTS.findIndex((p) => p.id === project.id);
              const motifIndex = rawIndex >= 0 ? rawIndex : 0;

              return (
                <div key={project.id} data-work-card>
                  <Link
                    to={`/work/${project.slug}`}
                    className="group block transition-transform duration-300 ease-out hover:-translate-y-1.5 will-change-transform"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-bg-soft">
                      <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] will-change-transform">
                        <WorldArtwork index={motifIndex} />
                      </div>
                    </div>

                    <h3 className="mt-3.5 text-lg font-bold tracking-[-0.02em] text-ink transition-colors group-hover:text-accent sm:text-xl">
                      {project.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted sm:text-[13px]">
                      {project.idea}
                    </p>
                    <p className="mt-2 text-xs font-medium text-accent">
                      {project.category}, {project.year}
                    </p>
                  </Link>
                </div>
              );
            })}

            {/* Dark CTA Card completing the 3x3 grid */}
            <div data-work-card>
              <div className="flex h-full min-h-[260px] flex-col justify-center rounded-2xl bg-panel-bg p-7 text-panel-text sm:p-8">
                <h3 className="text-2xl font-bold leading-snug tracking-[-0.02em] sm:text-[1.65rem]">
                  {SITE_CONTENT.work.ctaCard.headline}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-panel-muted sm:text-[13px]">
                  {SITE_CONTENT.work.ctaCard.description}
                </p>
                <a
                  href="#contact"
                  onClick={handleStartProject}
                  className="mt-6 inline-flex w-fit items-center rounded-full bg-panel-text px-5 py-2.5 text-xs font-semibold text-panel-bg transition-transform hover:-translate-y-0.5"
                >
                  {SITE_CONTENT.work.ctaCard.buttonLabel}
                </a>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* OLDER: Original Editorial 4:5 Portrait Grid */
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-5">
            <h2
              id="work-heading"
              className="font-editorial text-4xl text-ink sm:text-5xl lg:text-6xl"
            >
              {SITE_CONTENT.work.headingStart && `${SITE_CONTENT.work.headingStart} `}
              <span className="font-bold italic">{SITE_CONTENT.work.headingItalic}</span>
            </h2>

            <div className="flex items-center gap-4">
              <span className="label-mono text-xs text-muted">{countLabel}</span>
              <ViewStyleToggle workView={workView} onChange={setWorkView} />
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter projects by service"
            className="mt-6 flex flex-wrap gap-2"
          >
            {SITE_CONTENT.work.filters.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectCategory(category)}
                  className={[
                    'label-mono cursor-pointer rounded-full px-3.5 py-2 text-[11px] transition-colors',
                    isActive
                      ? 'bg-chip-active-bg text-chip-active-text'
                      : 'bg-chip-bg text-chip-text hover:bg-chip-active-bg/15',
                  ].join(' ')}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div
            ref={gridRef}
            className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProjects.map((project) => (
              <div key={project.id} data-work-card>
                <Link
                  to={`/work/${project.slug}`}
                  className="group block transition-transform duration-300 ease-out hover:-translate-y-1.5 will-change-transform"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-bg-soft">
                    <img
                      src={project.cover.src}
                      alt={project.cover.alt}
                      width={project.cover.width}
                      height={project.cover.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.035] will-change-transform"
                    />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <h3 className="font-editorial text-2xl text-ink sm:text-[1.7rem] group-hover:text-accent transition-colors">
                      {project.title}
                    </h3>
                    <span className="label-mono shrink-0 text-[11px] text-muted">
                      {project.year}
                    </span>
                  </div>
                  <p className="label-mono mt-1 text-[11px] text-muted">
                    {project.category}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
