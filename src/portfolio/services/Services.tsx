import { useMemo, useState } from 'react';
import { SectionHead } from '@/components/SectionHead';
import { caseStudies } from '@/data/projects';
import { serviceGroups, serviceLinks, serviceUsage } from '@/data/services';
import { useReveal } from '@/utils/hooks';

const ALL_PROJECT_NAMES = caseStudies.map((c) => c.name);

export function Services() {
  const ref = useReveal<HTMLElement>();
  const [active, setActive] = useState<string | null>(null);

  const related = useMemo(() => {
    const s = new Set<string>();
    if (!active) return s;
    s.add(active);
    for (const [a, b] of serviceLinks) {
      if (a === active) s.add(b);
      if (b === active) s.add(a);
    }
    return s;
  }, [active]);

  const activeProjects = useMemo(() => {
    if (!active) return new Set<string>();
    return new Set(serviceUsage[active] ?? []);
  }, [active]);

  return (
    <section ref={ref} id="services" className="section" aria-labelledby="services-title">
      <SectionHead
        id="services"
        index="03"
        label="Services"
        title={
          <>
            Strategy, marks, and<br />
            <em>social</em> craft together.
          </>
        }
        note="Hover, click, or tab onto any capability to see how disciplines link together and where they apply across studio work."
      />

      <div className={`bento ${active ? 'has-active' : ''}`}>
        {serviceGroups.map((g, gi) => (
          <article
            key={g.id}
            className="card skillgroup"
            data-reveal
            style={{ ['--d' as string]: `${0.05 + gi * 0.06}s` }}
          >
            <p className="card__label">
              <b>0{gi + 1}</b> · Discipline
            </p>
            <h3 className="skillgroup__title">{g.title}</h3>
            <p className="skillgroup__note">{g.note}</p>
            <ul className="chips">
              {g.items.map((item) => {
                const isAct = active === item;
                const isRel = related.has(item);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      className={`chip is-skill ${isAct ? 'is-active' : ''} ${isRel ? 'is-related' : ''}`}
                      onPointerEnter={() => setActive(item)}
                      onPointerLeave={() => setActive(null)}
                      onFocus={() => setActive(item)}
                      onBlur={() => setActive(null)}
                      onClick={() => setActive((cur) => (cur === item ? null : item))}
                    >
                      {item}
                    </button>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}

        <article className="card card--span-12 skills__used" data-reveal style={{ ['--d' as string]: '0.28s' }}>
          <p className="card__label">
            <b>Applied across</b> · Case studies
          </p>
          <ul className="chips">
            {ALL_PROJECT_NAMES.map((name) => (
              <li key={name} className={`chip is-project ${activeProjects.has(name) ? 'is-on' : ''}`}>
                {name}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
