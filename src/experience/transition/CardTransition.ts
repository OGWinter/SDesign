import gsap from 'gsap';
import { experience } from '@/state/experience';
import { sound } from '@/utils/sound';
import { engineRegistry } from '@/experience/engineRegistry';
import { heroRegistry } from '@/experience/heroRegistry';
import { BEATS, DURATIONS } from './TransitionTimeline';

export interface TransitionHandles {
  card: HTMLElement;
  onPortfolioMount: () => void;
}

/**
 * Morphs the hanging studio card photo cleanly into the Hero frame via FLIP
 * while straightening the canvas threads into architectural traces behind it.
 */
export function playCardTransition({ card, onPortfolioMount }: TransitionHandles) {
  const engine = engineRegistry.current;
  if (!engine) return;

  heroRegistry.entry = 'morph';
  engine.beginTransition();
  sound.whoosh();
  experience.set('TRANSITION');
  onPortfolioMount();

  const cardPhoto = card.querySelector<HTMLElement>('[data-card-photo]');
  const pose = engine.cardPose();
  const rect = cardPhoto?.getBoundingClientRect();

  // Detach a clone of the studio card graphic at its current viewport box
  const morph = document.createElement('div');
  morph.className = 'photo-morph';
  if (rect && cardPhoto) {
    morph.style.left = `${rect.left}px`;
    morph.style.top = `${rect.top}px`;
    morph.style.width = `${rect.width}px`;
    morph.style.height = `${rect.height}px`;
    morph.style.borderRadius = '6px';
    morph.style.transform = `rotate(${pose.theta}rad)`;
    morph.appendChild(cardPhoto.firstElementChild!.cloneNode(true));
    document.body.appendChild(morph);
  } else {
    void pose;
  }

  card.classList.add('is-leaving');
  const chrome = document.querySelector<HTMLElement>('.intro-chrome');

  requestAnimationFrame(() => {
    const heroPhoto = heroRegistry.photo;
    const dst = heroPhoto?.getBoundingClientRect();
    if (heroPhoto) heroPhoto.style.opacity = '0';

    const tl = gsap.timeline({
      onUpdate: () => engine.wake(),
      onComplete: () => {
        morph.remove();
        if (heroPhoto) heroPhoto.style.opacity = '';
        engine.enterPortfolio();
        experience.set('PORTFOLIO');
      },
    });

    tl.to(card, { opacity: 0, y: -36, duration: DURATIONS.slide, ease: 'power3.in' }, 0);
    if (chrome) tl.to(chrome, { opacity: 0, duration: DURATIONS.fade, ease: 'power2.out' }, 0);

    if (dst && morph.parentElement) {
      tl.to(
        morph,
        {
          left: dst.left,
          top: dst.top,
          width: dst.width,
          height: dst.height,
          borderRadius: 6,
          rotation: 0,
          duration: DURATIONS.morph,
          ease: 'power3.inOut',
        },
        BEATS.liftStart * 0.2,
      );
      tl.to(morph, { opacity: 0, duration: 0.25, ease: 'power1.out' }, BEATS.heroReveal);
    }

    tl.to(
      engine.world.params,
      {
        reveal: 0,
        morph: 1,
        portfolio: 1,
        labels: 0,
        ground: 0,
        duration: DURATIONS.wires,
        ease: 'power3.inOut',
      },
      BEATS.wiresStart,
    );
  });
}

/**
 * Quick skip / deep-link / reduced-motion entrance: snap wires directly to Hero layout.
 */
export function playQuickTransition(card: HTMLElement | null, onPortfolioMount: () => void) {
  const engine = engineRegistry.current;
  heroRegistry.entry = 'fade';
  if (card) card.style.visibility = 'hidden';
  onPortfolioMount();
  experience.set('TRANSITION');
  requestAnimationFrame(() => {
    if (engine) {
      engine.skip();
      engine.snap();
      engine.enterPortfolio();
    }
    experience.set('PORTFOLIO');
  });
}
