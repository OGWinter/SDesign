import { SectionHead } from '@/components/SectionHead';
import { profile } from '@/data/profile';
import { useReveal } from '@/utils/hooks';

const FOCUS_DISCIPLINES = [
  'Branding',
  'Creative Strategy',
  'Visual Identity',
  'Logo Design',
  'Social Media Design',
];

export function About() {
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} id="about" className="section about" aria-labelledby="about-title">
      <SectionHead
        id="about"
        index="01"
        label="About"
        title={
          <>
            Shakti means power —<br />
            visual craft with intent.
          </>
        }
      />

      <div className="bento">
        <article className="card about__intro" data-reveal>
          <p className="card__label">
            <b>Studio ethos</b> · Positioning
          </p>
          <p className="about__statement">
            Clarity turns aesthetics into{' '}
            <span className="wire-word">visual force</span>.
          </p>
          <p className="about__body">
            Shakti Design pairs foundational brand strategy and typography with systems built to
            live natively on today’s social feeds. Instead of treating identity guidelines and social
            campaigns as separate phases, every mark, palette, and carousel grid is designed from
            one cohesive creative blueprint.
          </p>
          <p className="about__body">
            Every case study slot on this site holds an explicit placeholder until approved client
            work and studio credentials are dropped in — keeping the craft honest and inspectable.
          </p>
        </article>

        {profile.metrics.map((m, i) => (
          <article
            key={m.label}
            className="card metric"
            data-reveal
            style={{ ['--d' as string]: `${0.06 + i * 0.06}s` }}
          >
            <p className="metric__value">{m.value}</p>
            <p className="metric__label">{m.label}</p>
          </article>
        ))}

        <article className="card about__focus" data-reveal style={{ ['--d' as string]: '0.24s' }}>
          <p className="card__label">
            <b>Core focus</b> · Five disciplines
          </p>
          <ul className="chips">
            {FOCUS_DISCIPLINES.map((d) => (
              <li key={d} className="chip">
                {d}
              </li>
            ))}
          </ul>
        </article>

        <article className="card about__now" data-reveal style={{ ['--d' as string]: '0.16s' }}>
          <p className="card__label">
            <span className="status-dot is-busy" aria-hidden="true" />
            <b>Studio status</b> · Booking
          </p>
          <p className="about__now-title">{profile.availability}</p>
          <p className="about__now-note">
            Currently accepting discovery conversations for brand identity systems, logo suites,
            and ongoing social media art direction.
          </p>
        </article>

        <article className="card about__where" data-reveal style={{ ['--d' as string]: '0.22s' }}>
          <p className="card__label">
            <span className="status-dot" aria-hidden="true" />
            <b>Base</b> · Studio footprint
          </p>
          <p className="about__now-title">{profile.location}</p>
          <p className="about__now-note">
            Working asynchronously across timezones with founders, cultural initiatives, and
            independent product teams.
          </p>
        </article>
      </div>
    </section>
  );
}
