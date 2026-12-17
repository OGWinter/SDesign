import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

const TAB_OFFSETS = [
  'ml-0',
  'ml-5 sm:ml-[18%]',
  'ml-10 sm:ml-[38%]',
  'ml-14 sm:ml-[58%]',
];

const Z_LAYERS = ['z-10', 'z-20', 'z-30', 'z-40'];

export default function ServicesSection() {
  const sectionRef = useRef(null);
  const hasRevealedRef = useRef(false);
  const prevViewRef = useRef(null);
  const [servicesView, setServicesView] = useState('folders');
  const [activeFolder, setActiveFolder] = useState(null);

  // Process cards only animate once on initial scroll, independent of Services view toggles
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return undefined;

    const processSteps = Array.from(root.querySelectorAll('[data-process-step]'));
    if (processSteps.length === 0) return undefined;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      gsap.set(processSteps, { opacity: 1, y: 0, clearProps: 'transform' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        processSteps,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: processSteps[0].parentElement,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return undefined;

    const serviceRows = Array.from(root.querySelectorAll('[data-service-row]'));

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      gsap.set(serviceRows, {
        opacity: 1,
        y: 0,
        clearProps: 'transform',
      });
      hasRevealedRef.current = true;
      prevViewRef.current = servicesView;
      return undefined;
    }

    const isViewSwitch =
      prevViewRef.current !== null && prevViewRef.current !== servicesView;
    prevViewRef.current = servicesView;

    const ctx = gsap.context(() => {
      if (isViewSwitch || hasRevealedRef.current) {
        gsap.fromTo(
          serviceRows,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
        ScrollTrigger.refresh();
        return;
      }

      serviceRows.forEach((row, index) => {
        gsap.fromTo(
          row,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            delay: index * 0.04,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: row,
              start: 'top 90%',
              once: true,
              onEnter: () => {
                hasRevealedRef.current = true;
              },
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [servicesView]);

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="border-t border-hairline bg-bg-soft px-4 py-16 sm:px-6 sm:py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Eyebrow + Folders / List View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p id="services-heading" className="label-mono text-xs text-accent">
            {SITE_CONTENT.services.eyebrow}
          </p>

          <div
            role="group"
            aria-label="Services layout toggle"
            className="inline-flex items-center gap-1 rounded-full border border-hairline bg-bg p-1"
          >
            {[
              { id: 'folders', label: 'Folders' },
              { id: 'list', label: 'List' },
            ].map((option) => {
              const active = servicesView === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setServicesView(option.id)}
                  className={[
                    'label-mono inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] transition-colors',
                    active
                      ? 'bg-chip-active-bg text-chip-active-text'
                      : 'text-ink hover:bg-chip-bg',
                  ].join(' ')}
                >
                  {option.id === 'folders' ? (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      className="h-3 w-3"
                    >
                      <path d="M1.5 4.25A1.25 1.25 0 0 1 2.75 3h3.1l1.3 1.5h6.1a1.25 1.25 0 0 1 1.25 1.25v6a1.25 1.25 0 0 1-1.25 1.25H2.75A1.25 1.25 0 0 1 1.5 11.75v-7.5Z" />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      className="h-3 w-3"
                    >
                      <path d="M2.5 4h11M2.5 8h11M2.5 12h11" strokeLinecap="round" />
                    </svg>
                  )}
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {servicesView === 'folders' ? (
          /* Four Stacked Tabbed Studio Folders */
          <div className="mt-8 flex flex-col">
            {SITE_CONTENT.services.items.map((service, index) => {
              const isEven = index % 2 === 1;
              const isLast = index === SITE_CONTENT.services.items.length - 1;
              const isSelected = activeFolder === service.title;
              const surfaceClass = isEven ? 'bg-band' : 'bg-bg';
              const overlapClass = index === 0 ? '' : '-mt-4 sm:-mt-5';
              const bodyRoundingClass =
                index === 0 ? 'rounded-2xl rounded-tl-none' : 'rounded-2xl';

              return (
                <div
                  key={service.title}
                  data-service-row
                  onClick={() =>
                    setActiveFolder((prev) =>
                      prev === service.title ? null : service.title
                    )
                  }
                  className={[
                    'group relative flex cursor-pointer flex-col items-start transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    Z_LAYERS[index] || 'z-10',
                    overlapClass,
                    isSelected
                      ? '-translate-y-3'
                      : 'hover:-translate-y-2.5',
                  ].join(' ')}
                >
                  {/* Folder Tab */}
                  <div
                    className={[
                      'relative z-20 -mb-[1px] inline-flex items-center gap-2.5 rounded-t-xl border border-b-0 px-4 pt-2 pb-2 transition-colors',
                      surfaceClass,
                      TAB_OFFSETS[index] || 'ml-0',
                      isSelected ? 'border-accent/50' : 'border-hairline',
                    ].join(' ')}
                  >
                    <span className="label-mono text-[10px] text-accent">
                      0{index + 1}
                    </span>
                    <span className="label-mono text-[10px] text-muted transition-colors group-hover:text-ink">
                      {service.title}
                    </span>
                  </div>

                  {/* Folder Body */}
                  <div
                    className={[
                      'relative z-10 w-full border px-6 pt-6 transition-colors sm:px-8 sm:pt-8',
                      isLast ? 'pb-7 sm:pb-9' : 'pb-11 sm:pb-14',
                      surfaceClass,
                      bodyRoundingClass,
                      isSelected ? 'border-accent/50' : 'border-hairline',
                      'shadow-[0_-10px_28px_-16px_rgba(10,26,68,0.2)]',
                    ].join(' ')}
                  >
                    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-baseline lg:gap-10">
                      <h2 className="font-editorial text-3xl text-ink transition-colors group-hover:text-accent sm:text-5xl lg:text-[3.25rem]">
                        {service.title}
                      </h2>
                      <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
                        {service.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Original Editorial Row List */
          <div className="mt-6 border-t border-hairline">
            {SITE_CONTENT.services.items.map((service) => (
              <div
                key={service.title}
                data-service-row
                className="flex flex-col justify-between gap-3 border-b border-hairline py-6 sm:py-8 lg:flex-row lg:items-baseline lg:gap-10"
              >
                <h2 className="font-editorial text-3xl text-ink sm:text-5xl lg:text-[3.25rem]">
                  {service.title}
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Four Numbered Process Steps */}
        <div className="mt-14 sm:mt-20">
          <p className="label-mono text-xs text-accent">
            {SITE_CONTENT.services.processEyebrow}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SITE_CONTENT.services.processSteps.map((step) => (
              <div
                key={step.number}
                data-process-step
                className="rounded-2xl border border-hairline bg-bg p-6"
              >
                <span className="label-mono text-xs text-accent">
                  {step.number}
                </span>
                <h3 className="font-editorial mt-3 text-3xl text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
