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
 * Morphs the hanging studio card visual cleanly into the Hero artwork slot via FLIP
 * while straightening the canvas threads into Hero navigation traces behind it.
 */
export function playCardTransition({ card, onPortfolioMount }: TransitionHandles) {
  const engine = engineRegistry.current;
  if (!engine) return;

  heroRegistry.entry = 'morph';
  engine.beginTransition();
  sound.whoosh();
  experience.set('TRANSITION');
  onPortfolioMount();

  // Remove any stale morph clones from interrupted runs
  document.querySelectorAll('.photo-morph').forEach((el) => el.remove());

  const cardPhoto = card.querySelector<HTMLElement>('[data-card-photo]');
  const pose = engine.cardPose();
  const rect = cardPhoto?.getBoundingClientRect();

  const morph = document.createElement('div');
  morph.className = 'photo-morph';
  if (rect && cardPhoto?.firstElementChild) {
    morph.style.left = `${rect.left}px`;
    morph.style.top = `${rect.top}px`;
    morph.style.width = `${rect.width}px`;
    morph.style.height = `${rect.height}px`;
    morph.style.borderRadius = '6px';
    morph.style.transform = `rotate(${pose.theta}rad)`;
    morph.appendChild(cardPhoto.firstElementChild.cloneNode(true));
    document.body.appendChild(morph);
    cardPhoto.style.opacity = '0';
  }

  card.classList.add('is-leaving');
  const chrome = document.querySelector<HTMLElement>('.intro-chrome');

  let tries = 0;
  const startTimeline = () => {
    const heroPhoto = heroRegistry.photo;
    const dst = heroPhoto?.getBoundingClientRect();

    // Wait up to ~20 animation frames for React 18 commit & Hero mount measurement
    if ((!heroPhoto || !dst || dst.width < 10) && tries < 20) {
      tries++;
      requestAnimationFrame(startTimeline);
      return;
    }

    const tl = gsap.timeline({
      onUpdate: () => engine.wake(),
      onComplete: () => {
        morph.remove();
        if (cardPhoto) cardPhoto.style.opacity = '';
        engine.enterPortfolio();
        experience.set('PORTFOLIO');
      },
    });

    tl.to(card, { opacity: 0, y: -36, duration: DURATIONS.slide, ease: 'power3.in' }, 0);
    if (chrome) tl.to(chrome, { opacity: 0, duration: DURATIONS.fade, ease: 'power2.out' }, 0);

    if (dst && dst.width > 0 && morph.parentElement) {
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
      tl.to(morph, { opacity: 0, duration: 0.28, ease: 'power1.out' }, BEATS.heroReveal);
    } else {
      morph.remove();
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
  };

  requestAnimationFrame(startTimeline);
}

/**
 * Quick skip / deep-link / reduced-motion entrance: snap wires directly to Hero layout.
 */
export function playQuickTransition(card: HTMLElement | null, onPortfolioMount: () => void) {
  document.querySelectorAll('.photo-morph').forEach((el) => el.remove());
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
