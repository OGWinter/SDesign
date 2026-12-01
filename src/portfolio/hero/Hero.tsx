import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowIcon } from '@/components/Icons';
import { MagneticButton } from '@/components/MagneticButton';
import { Portrait } from '@/components/Portrait';
import { StudioCompanion } from '@/components/StudioCompanion';
import { WireNavigation } from '@/components/WireNavigation';
import { profile } from '@/data/profile';
import { sections } from '@/data/sections';
import { incident } from '@/data/studioIncident';
import { engineRegistry } from '@/experience/engineRegistry';
import { heroRegistry } from '@/experience/heroRegistry';
import { BEATS } from '@/experience/transition/TransitionTimeline';
import { useExperience } from '@/state/experience';
import { scrollToTarget } from '@/animations/scroll';
import type { Pt } from '@/utils/math';
import './hero.css';

export function Hero() {
  const stage = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const briefRef = useRef<HTMLAnchorElement>(null);

  const [revealed, setRevealed] = useState(false);
  const [factIdx, setFactIdx] = useState(0);

  const measureAnchors = useCallback(() => {
    const engine = engineRegistry.current;
    const hero = sectionRef.current;
    const photo = photoRef.current;
    if (!engine || !hero || !photo) return;

    const hr = hero.getBoundingClientRect();
    const pr = photo.getBoundingClientRect();
    const ox = -hr.left;
    const oy = -hr.top;

    const ports: Pt[] = [];
    hero.querySelectorAll<HTMLElement>('[data-port]').forEach((el) => {
      const r = el.getBoundingClientRect();
      ports.push({ x: r.left + r.width / 2 + ox, y: r.top + oy });
    });

    const exits: Pt[] = [];
    hero.querySelectorAll<HTMLElement>('[data-exit]').forEach((el) => {
      const r = el.getBoundingClientRect();
      exits.push({ x: r.left + r.width / 2 + ox, y: r.bottom + oy });
    });

    const actR = actionsRef.current?.getBoundingClientRect();
    const clearY = actR ? actR.bottom + 24 + oy : undefined;

    engine.setHeroAnchors({
      photo: { x: pr.left + ox, y: pr.top + oy, w: pr.width, h: pr.height },
      ports,
      exits,
      clearY,
    });
  }, []);

  useEffect(() => {
    heroRegistry.photo = photoRef.current;
    measureAnchors();
    const hero = sectionRef.current;
    if (!hero) return;

    const ro = new ResizeObserver(measureAnchors);
    ro.observe(hero);
    if (photoRef.current) ro.observe(photoRef.current);
    window.addEventListener('resize', measureAnchors);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureAnchors);
      if (heroRegistry.photo === photoRef.current) heroRegistry.photo = null;
    };
  }, [measureAnchors]);

  useEffect(() => {
    if (stage === 'PORTFOLIO') {
      setRevealed(true);
      return;
    }
    if (stage === 'TRANSITION') {
      const delay = heroRegistry.entry === 'fade' ? 40 : BEATS.heroReveal * 1000;
      const t = window.setTimeout(() => setRevealed(true), delay);
      return () => window.clearTimeout(t);
    }
  }, [stage]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setFactIdx((f) => (f + 1) % incident.hero.facts.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section ref={sectionRef} id="top" className={`hero ${revealed ? 'is-revealed' : ''}`}>
      <div ref={photoRef} className="hero__photo" data-hero-photo>
        <Portrait variant="hero" eager />

        <div className="hero__node" aria-hidden="true">
          <span>{incident.hero.badgeLeft}</span>
          <span className="hero__node-up">● {incident.hero.statusUp}</span>
          <span key={factIdx} className="hero__node-fact">
            {incident.hero.facts[factIdx]}
          </span>
        </div>

        <div className="hero__sockets" aria-hidden="true">
          {sections.map((s) => (
            <span
              key={s.id}
              data-exit={s.index}
              data-to={s.label}
              onPointerEnter={() => engineRegistry.current?.highlightNav(Number(s.index) - 1)}
              onPointerLeave={() => engineRegistry.current?.highlightNav(null)}
            />
          ))}
        </div>

        <a
          ref={briefRef}
          href="#contact"
          className="hero__brief-btn"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('#contact');
          }}
        >
          <span>Start a brief</span>
          <ArrowIcon size={13} dir="up-right" />
        </a>

        <StudioCompanion pose="sit" visible={revealed} pointAt={briefRef.current} />
      </div>

      <div className="hero__content">
        <p className="hero__kicker hero__fade" style={{ ['--i' as string]: 0 }}>
          <span className="hero__dot" aria-hidden="true" />
          <span>{profile.role}</span>
        </p>

        <h1 className="hero__name">
          <span className="hero__line">
            <span>{profile.shortName}</span>
          </span>
          <span className="hero__line">
            <span>Design</span>
          </span>
        </h1>

        <ul className="hero__roles">
          {profile.roles.map((r, i) => (
            <li key={r} className="hero__line" style={{ ['--i' as string]: i + 1 }}>
              <span>{r}</span>
            </li>
          ))}
        </ul>

        <p className="hero__headline hero__fade" style={{ ['--i' as string]: 2 }}>
          {profile.headline[0]} {profile.headline[1]} <em>{profile.headline[2]}</em>
        </p>

        <p className="hero__lede hero__fade" style={{ ['--i' as string]: 3 }}>
          {profile.lede}
        </p>

        <div ref={actionsRef} className="hero__actions hero__fade" style={{ ['--i' as string]: 3.5 }}>
          <MagneticButton
            href="#work"
            className="btn btn--primary"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#work');
            }}
          >
            <span>View selected work</span>
            <ArrowIcon size={15} />
          </MagneticButton>
          <MagneticButton
            href="#contact"
            className="btn btn--ghost"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#contact');
            }}
          >
            <span>Book a discovery call</span>
          </MagneticButton>
        </div>
      </div>

      <a
        href="#about"
        className="hero__scroll hero__fade"
        style={{ ['--i' as string]: 5 }}
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget('#about');
        }}
      >
        <span className="hero__scroll-line" aria-hidden="true" />
        <span>Scroll</span>
      </a>

      <div className="hero__navwrap">
        <WireNavigation onPullChange={measureAnchors} />
      </div>
    </section>
  );
}
