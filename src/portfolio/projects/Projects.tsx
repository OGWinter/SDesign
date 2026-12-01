import { cursorState } from '@/components/cursorState';
import { ArrowIcon } from '@/components/Icons';
import { SectionHead } from '@/components/SectionHead';
import { caseStudies, moreStudies } from '@/data/projects';
import { useReveal } from '@/utils/hooks';
import { SystemMap } from './SystemMap';

export function Projects() {
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} id="work" className="section" aria-labelledby="work-title">
      <SectionHead
        id="work"
        index="02"
        label="Selected Work"
        title={
          <>
            Structured systems —<br />
            <em>ready</em> for real work.
          </>
        }
        note="Honest architectural case-study slots across Branding, Visual Identity, Logo Design, and Social Media Systems. Hover any node inside the diagrams to trace how each deliverable connects."
      />

      <div className="bento">
        {caseStudies.map((p, i) => {
          const featured = i === 0;
          return (
            <article
              key={p.id}
              className={`card project ${featured ? 'is-featured' : ''}`}
              data-reveal
              style={{ ['--d' as string]: `${0.05 + i * 0.08}s` }}
              onPointerEnter={() => cursorState.set('project', 'VIEW')}
              onPointerLeave={() => cursorState.set('default')}
            >
              <div className="project__info">
                <div className="project__top">
                  <p className="card__label">
                    <b>{p.index}</b> · Case Study
                  </p>
                  <span className={`pill ${p.statusKind === 'busy' ? 'is-busy' : 'is-up'}`}>
                    <span className="status-dot" aria-hidden="true" />
                    {p.status}
                  </span>
                </div>

                <h3 className="project__name">{p.name}</h3>
                <p className="project__tagline">{p.tagline}</p>

                <ul className="chips is-small">
                  {p.stack.map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
                  ))}
                </ul>

                <p className="project__result">{p.result}</p>

                <details className="project__more">
                  <summary>Scope &amp; creative breakdown</summary>
                  <dl>
                    <dt>Brief</dt>
                    <dd>{p.problem}</dd>
                    <dt>System built</dt>
                    <dd>{p.built}</dd>
                    <dt>Key decisions</dt>
                    <dd>
                      <ul className="project__depth">
                        {p.depth.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </dd>
                  </dl>
                </details>

                {p.links.length > 0 && (
                  <ul className="project__links">
                    {p.links.map((l) => (
                      <li key={l.label}>
                        <a className="btn-pill" href={l.href} target="_blank" rel="noreferrer">
                          <span>{l.label}</span>
                          <ArrowIcon size={13} dir="up-right" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <figure className="project__map">
                <SystemMap nodes={p.arch.nodes} edges={p.arch.edges} title={p.id} />
                <figcaption className="project__mapcap">
                  Interactive system blueprint · hover or focus nodes
                </figcaption>
              </figure>
            </article>
          );
        })}
      </div>

      <p className="bento__subhead" data-reveal>
        Studio Studies &amp; Archive Slots
      </p>

      <div className="bento" style={{ marginTop: 14 }}>
        {moreStudies.map((m, i) => (
          <article
            key={m.name}
            className="card mini"
            data-reveal
            style={{ ['--d' as string]: `${0.05 + i * 0.06}s` }}
          >
            <div className="mini__top">
              <span className="mini__stack">{m.stack}</span>
              <span>0{i + 4}</span>
            </div>
            <h3 className="mini__name">{m.name}</h3>
            <p className="mini__line">{m.line}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
