import { useMemo, useState } from 'react';
import type { ArchEdge, ArchNode } from '@/data/projects';
import { useInView } from '@/utils/hooks';

interface Props {
  nodes: ArchNode[];
  edges: ArchEdge[];
  title: string;
}

const W = 700;
const H = 330;
const PAD_X = 60;
const PAD_Y = 44;

const px = (x: number) => PAD_X + (x / 100) * (W - PAD_X * 2);
const py = (y: number) => PAD_Y + (y / 100) * (H - PAD_Y * 2);

function pillWidth(label: string, core?: boolean) {
  return Math.max(76, Math.ceil(label.length * 8.6 + (core ? 32 : 24)));
}

export function SystemMap({ nodes, edges, title }: Props) {
  const [ref, inView] = useInView<SVGSVGElement>('0px 0px -12% 0px');
  const [hot, setHot] = useState<string | null>(null);

  const byId = useMemo(() => {
    const m = new Map<string, ArchNode>();
    for (const n of nodes) m.set(n.id, n);
    return m;
  }, [nodes]);

  const connected = useMemo(() => {
    const s = new Set<string>();
    if (!hot) return s;
    s.add(hot);
    for (const e of edges) {
      if (e.from === hot) s.add(e.to);
      if (e.to === hot) s.add(e.from);
    }
    return s;
  }, [hot, edges]);

  return (
    <svg
      ref={ref}
      className={`sysmap ${inView ? 'is-in' : ''} ${hot ? 'has-hot' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Design system diagram for ${title}`}
    >
      <defs>
        <pattern id={`grid-${title}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" className="sysmap__dot" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#grid-${title})`} />

      {edges.map((e, i) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) return null;
        const x1 = px(a.x);
        const y1 = py(a.y);
        const x2 = px(b.x);
        const y2 = py(b.y);
        const cx = (x1 + x2) * 0.5;
        const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
        const isHot = !!hot && (e.from === hot || e.to === hot);
        return (
          <g
            key={`${e.from}-${e.to}`}
            className={`sysmap__edge ${isHot ? 'is-hot' : ''}`}
            style={{ ['--i' as string]: i }}
          >
            <path className="sysmap__wire" d={d} pathLength={1} />
            {e.label && (
              <text className="sysmap__edgelabel" x={cx} y={(y1 + y2) * 0.5 - 8} textAnchor="middle">
                {e.label}
              </text>
            )}
            <circle className="sysmap__pulse" r={isHot ? 3.5 : 2.5} opacity={inView ? 0.85 : 0}>
              <animateMotion dur={`${3 + (i % 3) * 0.6}s`} repeatCount="indefinite" path={d} />
            </circle>
          </g>
        );
      })}

      {nodes.map((n, i) => {
        const x = px(n.x);
        const y = py(n.y);
        const w = pillWidth(n.label, n.core);
        const h = 30;
        const isHot = connected.has(n.id);
        return (
          <g
            key={n.id}
            className={`sysmap__node ${n.core ? 'is-core' : ''} ${isHot ? 'is-hot' : ''}`}
            style={{ ['--i' as string]: i }}
            transform={`translate(${x}, ${y})`}
            onPointerEnter={() => setHot(n.id)}
            onPointerLeave={() => setHot(null)}
            tabIndex={0}
            onFocus={() => setHot(n.id)}
            onBlur={() => setHot(null)}
          >
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} />
            {n.core && <circle className="sysmap__core" cx={-w / 2 + 12} cy={0} r={3} />}
            <text x={n.core ? 6 : 0} y={4.2} textAnchor="middle">
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
