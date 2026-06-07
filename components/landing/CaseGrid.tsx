import Link from "next/link";
import clsx from "clsx";
import { ArrowUpRight, User, Dna, FlaskConical, Microscope } from "lucide-react";
import { CASES } from "@/lib/cases";
import { SectionTitle } from "@/components/ui/primitives";

const SOURCE_BADGE: Record<string, string> = {
  Synthea: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  TCGA: "border-violet-400/30 bg-violet-400/10 text-violet-300",
  MIMIC: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  TCIA: "border-sky-400/30 bg-sky-400/10 text-sky-300",
};

export function CaseGrid() {
  return (
    <section id="cases" className="mx-auto mt-28 max-w-6xl px-6">
      <SectionTitle
        eyebrow="Patient cases"
        title="Select a case to convene the board"
        desc="Three synthetic / de-identified oncology presentations, each exercising a distinct reasoning path — oncogene-addicted targeted therapy, HER2 antibody therapy, and MSI-high immunotherapy."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {CASES.map((c) => {
          const drivers = c.variants
            .filter((v) => ["EGFR", "BRAF", "ERBB2", "KRAS", "ALK", "PIK3CA"].includes(v.gene))
            .slice(0, 2);
          const topBio = c.biomarkers.slice(0, 2);
          return (
            <Link
              key={c.id}
              href={`/board/${c.id}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition hover:-translate-y-0.5 hover:border-vital-400/30 hover:bg-white/[0.04] hover:shadow-2xl hover:shadow-vital-500/10"
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-vital-500/10 opacity-0 blur-3xl transition group-hover:opacity-100" />
              <div className="flex items-center justify-between">
                <span className={clsx("rounded-md border px-2 py-0.5 text-[10px] font-semibold", SOURCE_BADGE[c.source] ?? "border-white/10 bg-white/5 text-slate-300")}>
                  {c.source}
                </span>
                <span className="mono text-[11px] text-slate-500">{c.id}</span>
              </div>

              <h3 className="mt-3 text-base font-semibold leading-snug text-slate-100">{c.cancerType}</h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">{c.oneLiner}</p>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-400">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  {c.demographics.age}{c.demographics.sex === "female" ? "F" : "M"} · ECOG {c.demographics.ecog ?? "N/A"}
                  {c.demographics.smokingStatus ? ` · ${c.demographics.smokingStatus}` : ""}
                </div>
                <div className="flex items-start gap-2 text-slate-400">
                  <Dna className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400/70" />
                  <span className="flex flex-wrap gap-1">
                    {drivers.map((v) => (
                      <span key={v.id} className="rounded border border-violet-400/20 bg-violet-400/10 px-1.5 py-0.5 text-[10px] text-violet-200">
                        {v.gene} {v.hgvsp ?? v.consequence ?? ""}
                      </span>
                    ))}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-slate-400">
                  <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/70" />
                  <span className="flex flex-wrap gap-1">
                    {topBio.map((b) => (
                      <span key={b.name} className="rounded border border-emerald-400/20 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] text-emerald-200">
                        {b.name}: {b.value}
                      </span>
                    ))}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Microscope className="h-3.5 w-3.5" /> {c.imaging.length} imaging · {c.variants.length} variants
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-vital-300 transition group-hover:gap-2">
                  Convene <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
