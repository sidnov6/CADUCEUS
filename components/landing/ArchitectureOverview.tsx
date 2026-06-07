import clsx from "clsx";
import { Database, Network, Layers, GitMerge, Workflow } from "lucide-react";
import { LAYERS, AGENTS } from "@/lib/agents/registry";
import type { Department } from "@/lib/types";
import { DEPT_STYLE } from "@/lib/ui";
import { SectionTitle } from "@/components/ui/primitives";

const DATA_SOURCES = [
  "Synthea", "MIMIC-IV", "TCGA", "TCIA", "CIViC", "ClinVar", "DGIdb",
  "PharmGKB", "openFDA", "DailyMed", "RxNorm", "PubMed/PMC", "NCI PDQ", "ClinicalTrials.gov",
];

function layerDepartments(layer: number) {
  const map = new Map<Department, { count: number; fanOut: boolean }>();
  for (const a of AGENTS.filter((x) => x.layer === layer)) {
    const cur = map.get(a.department) ?? { count: 0, fanOut: false };
    cur.count += 1;
    if (a.fanOut) cur.fanOut = true;
    map.set(a.department, cur);
  }
  return [...map.entries()];
}

export function ArchitectureOverview() {
  return (
    <section id="architecture" className="mx-auto mt-28 max-w-6xl px-6">
      <SectionTitle
        eyebrow="High-level architecture"
        title="Six layers from raw data to a signed-off plan"
        desc="A medallion data pipeline feeds a hybrid knowledge layer; a LangGraph-style supervisor orchestrates 55+ agents across seven tiers; a synthesis-and-safety round challenges the consensus before any human sees it."
      />

      {/* Data + knowledge rails */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Database className="h-4 w-4 text-vital-400" /> ① Data sources <span className="text-slate-500">— 100% free</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DATA_SOURCES.map((s) => (
              <span key={s} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300">
                {s}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Layers className="h-4 w-4 text-vital-400" /> ② Medallion pipeline
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            {["Bronze · raw", "Silver · FHIR-normalised", "Gold · Patient Case"].map((t, i) => (
              <div key={t} className="flex items-center gap-2">
                <span className={clsx("rounded-md border px-2 py-1", i === 2 ? "border-caduceus-400/30 bg-caduceus-400/10 text-caduceus-200" : "border-white/[0.07] bg-white/[0.03] text-slate-300")}>{t}</span>
                {i < 2 && <span className="text-slate-600">→</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Network className="h-4 w-4 text-vital-400" /> ③ Knowledge layer — hybrid retrieval
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-xs font-semibold text-slate-200">Vector store</div>
              <div className="mt-1 text-[11px] leading-snug text-slate-400">Chunked literature, drug labels & guideline text · medical embeddings</div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-xs font-semibold text-slate-200">Knowledge graph</div>
              <div className="mt-1 text-[11px] leading-snug text-slate-400">gene→drug, drug↔drug, variant→therapy relationships</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-3 text-[11px] text-emerald-200">
            <GitMerge className="h-3.5 w-3.5 shrink-0" />
            Provenance store: every claim → retrieved chunk → source document. The spine of the audit view.
          </div>
        </div>
      </div>

      {/* Layer stack */}
      <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-200">
        <Workflow className="h-4 w-4 text-caduceus-400" /> ④ Agent orchestration — {AGENTS.length} agents, 7 layers
      </div>
      <div className="mt-3 space-y-2.5">
        {LAYERS.map((layer) => {
          const depts = layerDepartments(layer.index);
          return (
            <div
              key={layer.index}
              className="group flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-white/10 hover:bg-white/[0.035] sm:flex-row sm:items-center"
            >
              <div className="flex w-full shrink-0 items-center gap-3 sm:w-64">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-vital-400/20 bg-vital-400/10 text-sm font-semibold text-vital-300">
                  L{layer.index}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-100">{layer.name}</div>
                  <div className="text-[11px] text-slate-500">{layer.description}</div>
                </div>
              </div>
              <div className="flex flex-1 flex-wrap gap-1.5">
                {depts.map(([dept, info]) => {
                  const st = DEPT_STYLE[dept];
                  return (
                    <span
                      key={dept}
                      className={clsx("inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium", st.border, st.soft, st.text)}
                    >
                      <span className={clsx("h-1.5 w-1.5 rounded-full", st.dot)} />
                      {dept}
                      <span className="rounded bg-white/10 px-1 text-[10px] text-slate-200">{info.count}</span>
                      {info.fanOut && <span className="text-[10px] uppercase tracking-wide text-slate-400">+fan-out</span>}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
