import { useCallback, useEffect, useState } from 'react';
import { scrollToTarget } from './animations/scroll';
import { Cursor } from './components/Cursor';
import { IntroScene } from './experience/intro/IntroScene';
import { Portfolio } from './portfolio/Portfolio';
import { experience, useExperience } from './state/experience';
import { usePrefersReducedMotion } from './utils/hooks';

export default function App() {
  const stage = useExperience();
  const reduced = usePrefersReducedMotion();
  const [showPortfolio, setShowPortfolio] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const settled = stage === 'PORTFOLIO';

  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', !settled);
  }, [settled]);

  const replay = useCallback(() => {
    document.querySelectorAll('.photo-morph').forEach((el) => el.remove());
    scrollToTarget(0, true);
    setShowPortfolio(false);
    experience.reset();
    setReplayKey((k) => k + 1);
  }, []);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <IntroScene key={replayKey} reduced={reduced} onPortfolioMount={() => setShowPortfolio(true)} />
      {showPortfolio && <Portfolio reduced={reduced} onReplay={replay} />}
    </>
  );
}
