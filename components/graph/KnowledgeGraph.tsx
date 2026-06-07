"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
} from "d3-force";
import type { PatientCase, TumorBoardReport } from "@/lib/types";
import { buildKnowledgeGraph, type GNode, type GLink, type GNodeType } from "@/lib/graph";
import { SectionTitle } from "@/components/ui/primitives";

type Pos = { x: number; y: number };
type SimNode = GNode & Pos & { vx?: number; vy?: number; fx?: number | null; fy?: number | null };

const W = 820;
const H = 520;

const NODE_STYLE: Record<GNodeType, { fill: string; stroke: string; r: number; text: string }> = {
  disease: { fill: "#16475a", stroke: "#54dcf0", r: 34, text: "#e6fcff" },
  gene: { fill: "#3b2a6b", stroke: "#a78bfa", r: 24, text: "#ede9fe" },
  drug: { fill: "#4a2a13", stroke: "#fb923c", r: 22, text: "#ffedd5" },
  biomarker: { fill: "#0f3d2e", stroke: "#34d399", r: 20, text: "#d1fae5" },
  trial: { fill: "#10333b", stroke: "#22d3ee", r: 18, text: "#cffafe" },
};

const LINK_STYLE: Record<GLink["kind"], { stroke: string; dash?: string; label: string }> = {
  altered_in: { stroke: "rgba(148,163,184,0.4)", label: "altered in" },
  targets: { stroke: "rgba(34,195,221,0.7)", label: "targets" },
  indicated_for: { stroke: "rgba(52,211,153,0.65)", label: "indicated for" },
  interacts_with: { stroke: "rgba(251,113,133,0.8)", dash: "4 3", label: "interacts with" },
  evaluates: { stroke: "rgba(34,211,238,0.5)", dash: "2 3", label: "evaluates" },
};

export function KnowledgeGraph({ pc, report }: { pc: PatientCase; report: TumorBoardReport }) {
  const graph = useMemo(() => buildKnowledgeGraph(pc, report), [pc, report]);
  const [nodes, setNodes] = useState<SimNode[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const dragId = useRef<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Settle the simulation synchronously, then render a static (draggable) graph.
  useEffect(() => {
    const sim: SimNode[] = graph.nodes.map((n, i) => {
      const a = (i / Math.max(1, graph.nodes.length)) * Math.PI * 2;
      return { ...n, x: W / 2 + Math.cos(a) * 150, y: H / 2 + Math.sin(a) * 110 };
    });
    const byId = new Map(sim.map((n) => [n.id, n]));
    const links = graph.links
      .map((l) => ({ source: byId.get(l.source)!, target: byId.get(l.target)! }))
      .filter((l) => l.source && l.target);

    const simulation = forceSimulation(sim)
      .force("link", forceLink(links).distance(96).strength(0.55))
      .force("charge", forceManyBody().strength(-540))
      .force("center", forceCenter(W / 2, H / 2))
      .force("collide", forceCollide().radius((d: any) => NODE_STYLE[(d as SimNode).type].r + 10))
      .stop();

    for (let i = 0; i < 320; i++) simulation.tick();

    // Clamp inside the viewport.
    for (const n of sim) {
      const r = NODE_STYLE[n.type].r + 4;
      n.x = Math.max(r, Math.min(W - r, n.x));
      n.y = Math.max(r, Math.min(H - r, n.y));
    }
    setNodes(sim.map((n) => ({ ...n })));
  }, [graph]);

  const posById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  function clientToSvg(e: React.PointerEvent): Pos {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  }
  const onDown = (id: string) => (e: React.PointerEvent) => {
    dragId.current = id;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!dragId.current) return;
    const { x, y } = clientToSvg(e);
    setNodes((ns) => ns.map((n) => (n.id === dragId.current ? { ...n, x, y } : n)));
  };
  const onUp = () => {
    dragId.current = null;
  };

  const neighbors = useMemo(() => {
    if (!hover) return new Set<string>();
    const s = new Set<string>([hover]);
    for (const l of graph.links) {
      if (l.source === hover) s.add(l.target);
      if (l.target === hover) s.add(l.source);
    }
    return s;
  }, [hover, graph.links]);

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      <SectionTitle
        eyebrow="Knowledge layer"
        title="Knowledge graph"
        desc="The structured backbone — genes, variants, drugs, diseases, biomarkers and trials connected by targets / indicated-for / interacts-with edges. Drag any node."
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-900/40">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="h-[520px] w-full touch-none select-none"
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
          >
            <defs>
              <radialGradient id="kg-bg" cx="50%" cy="45%" r="60%">
                <stop offset="0%" stopColor="rgba(34,195,221,0.07)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#kg-bg)" />

            {/* links */}
            {graph.links.map((l, i) => {
              const a = posById.get(l.source);
              const b = posById.get(l.target);
              if (!a || !b) return null;
              const ls = LINK_STYLE[l.kind];
              const active = !hover || neighbors.has(l.source) === false ? false : neighbors.has(l.source) && neighbors.has(l.target);
              return (
                <line
                  key={i}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={ls.stroke}
                  strokeWidth={hover && active ? 2.6 : 1.4}
                  strokeDasharray={ls.dash}
                  opacity={hover && !active ? 0.12 : 0.95}
                />
              );
            })}

            {/* nodes */}
            {nodes.map((n) => {
              const st = NODE_STYLE[n.type];
              const dim = hover ? !neighbors.has(n.id) : false;
              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x},${n.y})`}
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={onDown(n.id)}
                  onPointerEnter={() => setHover(n.id)}
                  onPointerLeave={() => setHover(null)}
                  opacity={dim ? 0.22 : 1}
                  style={{ transition: "opacity 0.2s" }}
                >
                  <circle r={st.r + 6} fill={st.stroke} opacity={hover === n.id ? 0.18 : 0} />
                  <circle r={st.r} fill={st.fill} stroke={st.stroke} strokeWidth={2} />
                  <text
                    textAnchor="middle"
                    dy="0.35em"
                    fill={st.text}
                    fontSize={n.type === "disease" ? 11 : 10}
                    fontWeight={600}
                    style={{ pointerEvents: "none" }}
                  >
                    {n.label.length > 13 ? n.label.slice(0, 12) + "…" : n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* legend */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Nodes</div>
            <div className="space-y-1.5">
              {(Object.keys(NODE_STYLE) as GNodeType[]).map((t) => (
                <div key={t} className="flex items-center gap-2 text-[12px] capitalize text-slate-300">
                  <span className="h-3 w-3 rounded-full" style={{ background: NODE_STYLE[t].fill, border: `2px solid ${NODE_STYLE[t].stroke}` }} />
                  {t}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Edges</div>
            <div className="space-y-1.5">
              {(Object.keys(LINK_STYLE) as GLink["kind"][]).map((k) => (
                <div key={k} className="flex items-center gap-2 text-[12px] text-slate-300">
                  <svg width="22" height="6"><line x1="0" y1="3" x2="22" y2="3" stroke={LINK_STYLE[k].stroke} strokeWidth="2" strokeDasharray={LINK_STYLE[k].dash} /></svg>
                  {LINK_STYLE[k].label}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] text-slate-500">
            {nodes.length} nodes · {graph.links.length} edges
          </div>
        </div>
      </div>
    </div>
  );
}
