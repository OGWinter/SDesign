import { useCallback, useEffect, useRef, useState } from 'react';
import { cursorState } from '@/components/cursorState';
import { profile } from '@/data/profile';
import { incident } from '@/data/studioIncident';
import { engineRegistry } from '@/experience/engineRegistry';
import { heroRegistry } from '@/experience/heroRegistry';
import { playCardTransition, playQuickTransition } from '@/experience/transition/CardTransition';
import { experience, useExperience } from '@/state/experience';
import { sound } from '@/utils/sound';
import { IntroEngine } from './IntroEngine';
import { ProfileCard } from './ProfileCard';

interface Props {
  reduced: boolean;
  onPortfolioMount: () => void;
}

export function IntroScene({ reduced, onPortfolioMount }: Props) {
  const stage = useExperience();
  const settled = stage === 'PORTFOLIO';
  const showCard = !settled;

  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const nightRef = useRef<HTMLDivElement>(null);
  const logStatusRef = useRef<HTMLSpanElement>(null);
  const logCountRef = useRef<HTMLSpanElement>(null);
  const logLinesRef = useRef<HTMLDivElement>(null);
  const logWireRef = useRef<HTMLSpanElement>(null);

  const engineRef = useRef<IntroEngine | null>(null);
  const openingRef = useRef(false);
  const mountCb = useRef(onPortfolioMount);
  mountCb.current = onPortfolioMount;

  const [cardInteractive, setCardInteractive] = useState(false);
  const [cueVisible, setCueVisible] = useState(false);
  const [chromeIn, setChromeIn] = useState(false);
  const [granted, setGranted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);

  const openCard = useCallback(() => {
    if (openingRef.current || !cardRef.current) return;
    openingRef.current = true;
    cursorState.set('default');
    setCardInteractive(false);
    setCueVisible(false);
    setGranted(true);
    sound.plug();
    window.setTimeout(() => {
      if (cardRef.current) {
        playCardTransition({ card: cardRef.current, onPortfolioMount: mountCb.current });
      }
    }, 420);
  }, []);

  const skipIntro = useCallback(() => {
    if (openingRef.current) return;
    openingRef.current = true;
    cursorState.set('default');
    playQuickTransition(cardRef.current, mountCb.current);
  }, []);

  const playIntro = useCallback(() => {
    if (engineRef.current?.play()) setPlaying(true);
  }, []);

  useEffect(() => {
    setCoarsePointer(window.matchMedia('(pointer: coarse)').matches);
    const id = requestAnimationFrame(() => setChromeIn(true));

    const deepHash = window.location.hash && window.location.hash !== '#top' ? window.location.hash : null;
    if (deepHash) heroRegistry.pendingHash = deepHash;

    const runQuick = () => {
      openingRef.current = true;
      playQuickTransition(cardRef.current, mountCb.current);
    };

    const engine = new IntroEngine(
      {
        back: backRef.current!,
        front: frontRef.current!,
        hit: hitRef.current!,
        card: cardRef.current!,
        hint: hintRef.current!,
        bubble: bubbleRef.current!,
        night: nightRef.current!,
        log: {
          status: logStatusRef.current!,
          count: logCountRef.current!,
          lines: logLinesRef.current!,
          wire: logWireRef.current!,
        },
        onCardInteractive: setCardInteractive,
        onCue: setCueVisible,
        onAutoPlayEnd: () => setPlaying(false),
        onCardAutoOpen: openCard,
      },
      reduced || !!deepHash,
    );

    engineRef.current = engine;
    engineRegistry.current = engine;

    if (deepHash) runQuick();

    return () => {
      cancelAnimationFrame(id);
      engine.destroy();
      engineRef.current = null;
      if (engineRegistry.current === engine) engineRegistry.current = null;
      document.documentElement.classList.remove('is-night');
    };
  }, [reduced, openCard]);

  useEffect(() => {
    const engine = engineRef.current;
    const hero = document.getElementById('top');
    if (!engine || !settled || !hero) return;
    const io = new IntersectionObserver(([e]) => engine.setPaused(!e.isIntersecting), {
      threshold: 0.01,
    });
    io.observe(hero);
    return () => io.disconnect();
  }, [settled]);

  const hintText = coarsePointer ? incident.hint : incident.hintKeyboard;

  return (
    <>
      {showCard && <div ref={nightRef} className="stage-night" aria-hidden="true" />}

      <canvas ref={backRef} className={`stage-canvas stage-canvas--back ${settled ? 'is-docked' : ''}`} aria-hidden="true" />
      <canvas ref={frontRef} className={`stage-canvas stage-canvas--front ${settled ? 'is-docked' : ''}`} aria-hidden="true" />

      <div ref={hitRef} className={`stage-hit ${settled || cardInteractive ? 'is-off' : ''}`} />

      {showCard && (
        <div className="intro">
          <div ref={hintRef} className="intro-hint" aria-hidden="true">
            <span className="intro-hint__arrow">←</span>
            <span>{hintText}</span>
          </div>

          <div ref={bubbleRef} className="intro-bubble" aria-live="polite" />

          <ProfileCard
            ref={cardRef}
            interactive={cardInteractive}
            cueVisible={cueVisible}
            onOpen={openCard}
            onDragStart={(e) => engineRef.current?.startCardDrag(e)}
            onHover={(h) => engineRef.current?.hoverCard(h)}
          />

          <div className={`intro-chrome ${chromeIn ? 'is-in' : ''}`}>
            <div className="intro-chrome__brand">
              <span className="intro-chrome__mono">{profile.mono}</span>
              <span className="intro-chrome__name">{profile.name}</span>
            </div>

            <div className="intro-actions">
              {!reduced && (
                <button
                  type="button"
                  className="intro-play"
                  onClick={playIntro}
                  disabled={playing}
                  aria-label={playing ? 'Playing studio intro automatically' : 'Play studio intro automatically'}
                >
                  <span className="intro-play__icon" aria-hidden="true">
                    {playing ? <span className="intro-play__eq" /> : '▶'}
                  </span>
                  <span>{playing ? 'Playing' : 'Play intro'}</span>
                </button>
              )}
              <button
                type="button"
                className="intro-skip"
                onClick={skipIntro}
                aria-label="Skip intro and go to portfolio"
              >
                Skip intro →
              </button>
            </div>

            <div className="intro-term" aria-live="polite">
              <div className="intro-term__head">
                <span className="intro-term__tag">{incident.headerTag}</span>
                <span ref={logStatusRef} className="intro-term__status" data-status={incident.statuses.down}>
                  {incident.statuses.down}
                </span>
                <span ref={logCountRef} className="intro-term__count">
                  0/{incident.wireLogs.length} {incident.countUnit}
                </span>
              </div>
              <div ref={logLinesRef} className="intro-term__lines" />
              <div className="intro-term__wire" aria-hidden="true">
                <span ref={logWireRef} />
              </div>
            </div>
          </div>
        </div>
      )}

      {granted && !settled && <div className="sr-only">{incident.cardAccess}</div>}
    </>
  );
}

void experience;
