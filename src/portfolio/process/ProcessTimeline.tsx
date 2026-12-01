import { ArrowIcon } from '@/components/Icons';
import { SectionHead } from '@/components/SectionHead';
import { processStages } from '@/data/process';
import { scrollToTarget } from '@/animations/scroll';
import { useReveal } from '@/utils/hooks';

export function ProcessTimeline() {
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} id="process" className="section" aria-labelledby="process-title">
      <SectionHead
        id="process"
        index="04"
        label="Process"
        title={
          <>
            Four stages from<br />
            brief to <em>launch</em>.
          </>
        }
        note="A transparent creative cadence (provisional studio workflow placeholders pending client-specific milestones)."
      />

      <div className="bento">
        {processStages.map((item, i) => (
          <article
            key={item.title}
            className={`card xpcard ${item.kind === 'primary' ? 'is-primary' : ''}`}
            data-reveal
            style={{ ['--d' as string]: `${0.05 + i * 0.08}s` }}
          >
            <div className="xpcard__top">
              <span className="xpcard__mono">{item.mono}</span>
              <span className="pill">
                <span className="status-dot" aria-hidden="true" />
                {item.period}
              </span>
            </div>

            <h3 className="xpcard__org">{item.title}</h3>
            <p className="xpcard__role">{item.role}</p>

            <ul className="xpcard__points">
              {item.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>

            {item.link && (
              <a
                href={item.link.href}
                className="btn-pill xpcard__link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(item.link!.href);
                }}
              >
                <span>{item.link.label}</span>
                <ArrowIcon size={13} />
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
