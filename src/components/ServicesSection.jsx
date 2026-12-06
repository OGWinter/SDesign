import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export default function ServicesSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return undefined;

    const serviceRows = Array.from(root.querySelectorAll('[data-service-row]'));
    const processSteps = Array.from(root.querySelectorAll('[data-process-step]'));

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      gsap.set([...serviceRows, ...processSteps], {
        opacity: 1,
        y: 0,
        clearProps: 'transform',
      });
      return undefined;
    }

    const ctx = gsap.context(() => {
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
            },
          }
        );
      });

      if (processSteps.length > 0) {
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
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="border-t border-hairline bg-bg-soft px-4 py-16 sm:px-6 sm:py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <p id="services-heading" className="label-mono text-xs text-accent">
          {SITE_CONTENT.services.eyebrow}
        </p>

        {/* Four Editorial Service Rows */}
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
