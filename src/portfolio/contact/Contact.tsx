import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowIcon, SocialIcon } from '@/components/Icons';
import { SectionHead } from '@/components/SectionHead';
import { profile } from '@/data/profile';
import { sections } from '@/data/sections';
import { useReveal } from '@/utils/hooks';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  onReplay: () => void;
}

const NODE_X = 920;
const NODE_Y = 420;
const CONVERGE_Y = [90, 255, 420, 585, 750];

export function Contact({ onReplay }: Props) {
  const secRef = useReveal<HTMLElement>();
  const fieldRef = useRef<SVGSVGElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const svg = fieldRef.current;
    const sec = secRef.current;
    if (!svg || !sec) return;

    const wires = Array.from(svg.querySelectorAll<SVGPathElement>('.contact__wire'));
    const out = svg.querySelector<SVGPathElement>('.contact__out');
    wires.forEach((p) => {
      p.style.strokeDasharray = '1';
      p.style.strokeDashoffset = '1';
    });
    if (out) {
      out.style.strokeDasharray = '1';
      out.style.strokeDashoffset = '1';
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec,
        start: 'top 75%',
        end: 'center 45%',
        scrub: 0.45,
      },
    });

    tl.to(wires, { strokeDashoffset: 0, duration: 0.65, stagger: 0.04, ease: 'none' }, 0)
      .to(svg, { '--node': 1, duration: 0.25, ease: 'none' }, 0.48)
      .to(out, { strokeDashoffset: 0, duration: 0.38, ease: 'none' }, 0.62);

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [secRef]);

  const copyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section ref={secRef} id="contact" className="section contact" aria-labelledby="contact-title">
      <svg
        ref={fieldRef}
        className="contact__field"
        viewBox="0 0 1200 840"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {CONVERGE_Y.map((y, i) => (
          <path
            key={sections[i]?.id ?? i}
            className="contact__wire"
            pathLength={1}
            strokeWidth={1.35}
            d={`M -40 ${y} C 380 ${y}, 540 ${NODE_Y}, ${NODE_X} ${NODE_Y}`}
          />
        ))}
        <path
          className="contact__out"
          pathLength={1}
          d={`M ${NODE_X} ${NODE_Y} C 1020 ${NODE_Y}, 1110 ${NODE_Y}, 1260 ${NODE_Y}`}
        />
        <g className="contact__node" transform={`translate(${NODE_X}, ${NODE_Y})`}>
          <circle className="contact__halo" r="46" />
          <circle className="contact__core" r="10" />
          <circle className="contact__pin" r="4" />
        </g>
      </svg>

      <div className="contact__inner">
        <SectionHead id="contact" index="05" label="Contact" />

        <h2 id="contact-title" className="contact__title" data-reveal>
          Let’s shape<br />
          something <em>bold</em>.
        </h2>

        <p className="contact__note" data-reveal style={{ ['--d' as string]: '0.1s' }}>
          Open for branding, creative strategy, visual identity, logo craft, and social media design
          engagements. Send a brief or start a conversation.
        </p>

        <ul className="contact__links" data-reveal style={{ ['--d' as string]: '0.18s' }}>
          <li className="contact__email">
            {profile.email ? (
              <>
                <a className="contact__link" href={`mailto:${profile.email}`}>
                  <SocialIcon kind="email" size={20} />
                  <span className="contact__k mono">Email · Direct brief</span>
                  <ArrowIcon size={16} dir="up-right" />
                  <span className="contact__v">{profile.email}</span>
                </a>
                <button
                  type="button"
                  className={`contact__copy mono ${copied ? 'is-done' : ''}`}
                  onClick={copyEmail}
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </>
            ) : (
              <div className="contact__link is-pending" aria-label="Studio email placeholder">
                <SocialIcon kind="email" size={20} />
                <span className="contact__k mono">Email · Studio inbox</span>
                <span className="contact__pending-tag mono">To confirm</span>
                <span className="contact__v">{profile.emailPlaceholder}</span>
              </div>
            )}
          </li>

          {profile.socials.map((s) => (
            <li key={s.label}>
              {s.href ? (
                <a className="contact__link" href={s.href} target="_blank" rel="noreferrer">
                  <SocialIcon kind={s.kind} size={18} />
                  <span className="contact__k mono">{s.label}</span>
                  <ArrowIcon size={16} dir="up-right" />
                  <span className="contact__v">{s.value}</span>
                </a>
              ) : (
                <div className="contact__link is-pending">
                  <SocialIcon kind={s.kind} size={18} />
                  <span className="contact__k mono">{s.label}</span>
                  <span className="contact__pending-tag mono">Pending link</span>
                  <span className="contact__v">{s.value}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      <footer className="footer">
        <p className="footer__sign serif" style={{ margin: 0 }}>
          Ideas with visual force.
        </p>
        <div className="footer__meta mono">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>{profile.availability}</span>
          <button type="button" className="footer__replay" onClick={onReplay}>
            Replay intro
          </button>
        </div>
      </footer>
    </section>
  );
}
