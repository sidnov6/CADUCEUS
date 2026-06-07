"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { ShieldCheck, Search, FileCheck2 } from "lucide-react";
import type { TumorBoardReport } from "@/lib/types";
import { LAYERS } from "@/lib/agents/registry";
import { CitationRow } from "@/components/CitationChip";
import { SectionTitle } from "@/components/ui/primitives";

export function ProvenancePanel({ report }: { report: TumorBoardReport }) {
  const [q, setQ] = useState("");
  const [layer, setLayer] = useState<number | "all">("all");

  const filtered = useMemo(() => {
    return report.provenance.filter((p) => {
      if (layer !== "all" && p.layer !== layer) return false;
      if (q && !`${p.claim} ${p.agentName} ${p.sourceIds.join(" ")}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [report.provenance, q, layer]);

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      <SectionTitle
        eyebrow="Audit"
        title="Provenance log"
        desc="Append-only record linking every clinical claim to a retrievable source. This is what makes the system trustworthy to a CMO."
        right={
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-2 text-sm">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-semibold text-emerald-300">{report.metrics.citationGroundingRate}%</span>
            <span className="text-slate-400">grounded · {report.provenance.length} records</span>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search claims, agents, sources…"
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-600 focus:border-vital-400/40 focus:outline-none"
          />
        </div>
        <select
          value={layer}
          onChange={(e) => setLayer(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="rounded-xl border border-white/10 bg-ink-800 py-2 pl-3 pr-8 text-sm text-slate-200 focus:border-vital-400/40 focus:outline-none"
        >
          <option value="all">All layers</option>
          {LAYERS.map((l) => (
            <option key={l.index} value={l.index}>L{l.index} · {l.name}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.07]">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2.5 font-medium">Agent</th>
              <th className="px-4 py-2.5 font-medium">Claim</th>
              <th className="px-4 py-2.5 font-medium">Sources</th>
              <th className="px-4 py-2.5 font-medium text-center">Valid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {filtered.map((p) => (
              <tr key={p.id} className="align-top hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="text-[12px] font-medium text-slate-200">{p.agentName}</div>
                  <div className="text-[10px] text-slate-600">L{p.layer}</div>
                </td>
                <td className="px-4 py-3 text-slate-300">{p.claim}</td>
                <td className="px-4 py-3"><CitationRow ids={p.sourceIds} sources={report.sources} /></td>
                <td className="px-4 py-3 text-center">
                  <span className={clsx("inline-flex h-5 w-5 items-center justify-center rounded-full", p.validated ? "bg-emerald-400/15 text-emerald-400" : "bg-rose-400/15 text-rose-400")}>
                    <FileCheck2 className="h-3 w-3" />
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-sm text-slate-600">No matching records.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
