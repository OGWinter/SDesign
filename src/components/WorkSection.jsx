import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, SITE_CONTENT } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export default function WorkSection({
  selectedCategory,
  onSelectCategory,
  contentRevealed = true,
}) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const hasAnimatedInitialRef = useRef(false);
  const prevCategoryRef = useRef(selectedCategory);

  const filteredProjects =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedCategory);

  // Staggered GSAP ScrollTrigger reveal on initial scroll, plus crisp re-stagger on filter change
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
      ScrollTrigger.refresh();
      return undefined;
    }

    const isFilterSwitch = prevCategoryRef.current !== selectedCategory;
    prevCategoryRef.current = selectedCategory;

    const ctx = gsap.context(() => {
      if (isFilterSwitch || hasAnimatedInitialRef.current) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.06,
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
  }, [selectedCategory, filteredProjects.length]);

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
      {/* Heading + Count */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-5">
        <h2
          id="work-heading"
          className="font-editorial text-4xl text-ink sm:text-5xl lg:text-6xl"
        >
          {SITE_CONTENT.work.headingStart && `${SITE_CONTENT.work.headingStart} `}
          <span className="font-bold italic">{SITE_CONTENT.work.headingItalic}</span>
        </h2>
        <span className="label-mono text-xs text-muted">{countLabel}</span>
      </div>

      {/* Category Filter Chips */}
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

      {/* 3 / 2 / 1 Responsive Project Grid */}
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
    </section>
  );
}
