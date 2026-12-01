import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PathGeom {
  d: string;
  len: number;
}

/**
 * Draws the vermilion accent wire running down through every `.section-head__node`
 * inside `<main className="world">`, tracing down with ScrollTrigger progress.
 */
export function SectionWire() {
  const svgRef = useRef<SVGSVGElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const [geom, setGeom] = useState<PathGeom>({ d: '', len: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    const world = svg?.parentElement;
    if (!svg || !world) return;

    const measure = () => {
      const wr = world.getBoundingClientRect();
      const nodes = Array.from(world.querySelectorAll<HTMLElement>('[data-wire-node]'));
      if (nodes.length < 2) return;

      const pts = nodes.map((n) => {
        const r = n.getBoundingClientRect();
        return {
          x: r.left - wr.left + r.width / 2,
          y: r.top - wr.top + r.height / 2,
        };
      });

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const midY = (a.y + b.y) * 0.5;
        d += ` C ${a.x.toFixed(1)} ${midY.toFixed(1)}, ${b.x.toFixed(1)} ${midY.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }
      svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
      if (trackRef.current) {
        trackRef.current.setAttribute('d', d);
        const len = trackRef.current.getTotalLength();
        setGeom({ d, len });
      }
    };

    const ro = new ResizeObserver(measure);
    ro.observe(world);
    window.addEventListener('resize', measure);
    measure();

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const line = lineRef.current;
    const world = svgRef.current?.parentElement;
    if (!line || !world || !geom.len) return;

    line.style.strokeDasharray = `${geom.len}`;
    line.style.strokeDashoffset = `${geom.len}`;

    const tween = gsap.to(line, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: world,
        start: 'top 55%',
        end: 'bottom 85%',
        scrub: 0.35,
      },
    });
    ScrollTrigger.refresh();

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [geom]);

  return (
    <svg ref={svgRef} className="section-wire" aria-hidden="true" preserveAspectRatio="none">
      <path ref={trackRef} className="section-wire__track" d={geom.d} />
      <path ref={lineRef} className="section-wire__line" d={geom.d} />
    </svg>
  );
}
