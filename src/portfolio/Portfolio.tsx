import { useEffect } from 'react';
import { scrollToTarget, startSmoothScroll } from '@/animations/scroll';
import { SectionWire } from '@/components/SectionWire';
import { StudioCompanion } from '@/components/StudioCompanion';
import { StudioRails } from '@/components/StudioRails';
import { heroRegistry } from '@/experience/heroRegistry';
import { useExperience } from '@/state/experience';
import { usePageSpy } from '@/utils/hooks';
import { About } from './about/About';
import { Contact } from './contact/Contact';
import { Hero } from './hero/Hero';
import { ProcessTimeline } from './process/ProcessTimeline';
import { Projects } from './projects/Projects';
import { Services } from './services/Services';
import { SiteNav } from './SiteNav';

interface Props {
  reduced: boolean;
  onReplay: () => void;
}

export function Portfolio({ reduced, onReplay }: Props) {
  const stage = useExperience();
  const settled = stage === 'PORTFOLIO';
  const { pastHero, active } = usePageSpy();

  useEffect(() => {
    if (!settled || reduced) return;
    return startSmoothScroll();
  }, [settled, reduced]);

  useEffect(() => {
    if (!settled || !heroRegistry.pendingHash) return;
    const hash = heroRegistry.pendingHash;
    heroRegistry.pendingHash = null;
    window.setTimeout(() => scrollToTarget(hash, reduced), 120);
  }, [settled, reduced]);

  return (
    <>
      <SiteNav active={active} pastHero={pastHero} revealed={settled} />
      <StudioRails active={active} visible={settled && pastHero} />
      <StudioCompanion pose="stand" activeSection={active} visible={settled && pastHero} />

      <Hero />

      <main className="world">
        <SectionWire />
        <About />
        <Projects />
        <Services />
        <ProcessTimeline />
        <Contact onReplay={onReplay} />
      </main>
    </>
  );
}
