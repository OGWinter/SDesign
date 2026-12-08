import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return undefined;

    const blocks = Array.from(root.querySelectorAll('[data-about-reveal]'));
    if (blocks.length === 0) return undefined;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      gsap.set(blocks, { opacity: 1, y: 0, clearProps: 'transform' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        blocks,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: root,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const { eyebrow, name, role, cardLabel, bio, portrait, tools, facts } =
    SITE_CONTENT.about;

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="border-t border-hairline bg-bg px-4 py-16 sm:px-6 sm:py-24 lg:px-10"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Framed Editorial Portrait Card */}
        <div data-about-reveal className="lg:col-span-5">
          <div className="mx-auto aspect-[4/5] w-full max-w-md rounded-2xl border border-hairline bg-bg-soft p-3 sm:p-4 lg:mx-0">
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-hairline">
              <p className="label-mono shrink-0 border-b border-hairline px-4 py-2.5 text-[10px] text-muted sm:px-5 sm:py-3">
                {cardLabel}
              </p>

              <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-band">
                {portrait.src ? (
                  <img
                    src={portrait.src}
                    alt={portrait.alt}
                    width={portrait.width}
                    height={portrait.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-6 text-center">
                    <span className="label-mono text-xs text-muted">
                      Portrait Photo
                    </span>
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-hairline px-4 py-3 sm:px-5 sm:py-3.5">
                <p className="font-editorial text-2xl text-ink sm:text-3xl">
                  <span className="font-bold">{name}</span>
                </p>
                <p className="mt-1 text-sm font-normal text-muted sm:text-base">
                  {role}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Bio, Tool Tags, Mono Facts */}
        <div className="lg:col-span-7">
          <p id="about-heading" data-about-reveal className="label-mono text-xs text-accent">
            {eyebrow}
          </p>

          <p
            data-about-reveal
            className="font-editorial mt-4 text-3xl text-ink sm:text-4xl lg:text-[2.65rem]"
          >
            {bio}
          </p>

          {/* Tool Tags */}
          <div data-about-reveal className="mt-8">
            <p className="label-mono text-[10px] text-muted">Tools</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {tools.map((tool) => (
                <span
                  key={tool}
                  className="group relative inline-flex cursor-default select-none items-center overflow-hidden rounded-full border border-hairline/70 bg-chip-bg px-3.5 py-1.5 text-[11px] text-chip-text transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-[1.03] will-change-transform"
                >
                  {/* Rising theme-matched gradient fill sweep (transform + opacity only) */}
                  <span
                    aria-hidden="true"
                    style={{ backgroundImage: 'var(--theme-chip-hover-gradient)' }}
                    className="pointer-events-none absolute inset-0 translate-y-full rounded-full opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100"
                  />
                  {/* Subtle angled gradient shimmer on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-[transform,opacity] duration-500 ease-out group-hover:translate-x-full group-hover:opacity-100"
                  />
                  {/* Rolling label stack */}
                  <span className="label-mono relative z-10 block overflow-hidden leading-tight">
                    <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
                      {tool}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 block translate-y-full text-chip-active-text transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
                    >
                      {tool}
                    </span>
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Facts in Small Mono Labels */}
          <dl
            data-about-reveal
            className="mt-10 grid grid-cols-1 gap-6 border-t border-hairline pt-7 sm:grid-cols-3"
          >
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="label-mono text-[10px] text-muted">
                  {fact.label}
                </dt>
                <dd className="label-mono mt-1.5 text-xs text-ink">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
