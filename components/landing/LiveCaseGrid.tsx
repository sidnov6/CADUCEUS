import Link from "next/link";
import { Radio, Dna, ArrowUpRight, Database, ShieldAlert } from "lucide-react";
import { LIVE_CASE_TEMPLATES } from "@/lib/live/registry";
import { SectionTitle } from "@/components/ui/primitives";

export function LiveCaseGrid() {
  return (
    <section id="live" className="mx-auto mt-28 max-w-6xl px-6">
      <SectionTitle
        eyebrow="Real patients · live"
        title="Or run the board on a real patient"
        desc="These pull real, de-identified cancer patients from the NCI Genomic Data Commons (TCGA) open tier in real time — no API key, no credentialing. Variants are annotated live against CIViC, drug safety from openFDA, trials from ClinicalTrials.gov, literature from Europe PMC. Honest data gaps are marked, never fabricated."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px]">
        {["NCI GDC / TCGA", "CIViC", "openFDA + FAERS", "ClinicalTrials.gov", "Europe PMC"].map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-2.5 py-1 text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {s}
          </span>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {LIVE_CASE_TEMPLATES.map((t) => (
          <Link
            key={t.caseId}
            href={`/board/${encodeURIComponent(t.caseId)}`}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.03] p-5 transition hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-emerald-400/[0.06] hover:shadow-2xl hover:shadow-emerald-500/10"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-500/10 opacity-0 blur-3xl transition group-hover:opacity-100" />
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <Radio className="h-3 w-3" /> LIVE · TCGA
              </span>
              <span className="mono text-[11px] text-slate-500">{t.project}</span>
            </div>

            <h3 className="mt-3 text-base font-semibold leading-snug text-slate-100">{t.cancerType}</h3>
            <div className="mt-2 inline-flex w-fit items-center gap-1.5 rounded border border-violet-400/20 bg-violet-400/10 px-1.5 py-0.5 text-[11px] text-violet-200">
              <Dna className="h-3 w-3" /> {t.driver}
            </div>
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-400">{t.blurb}</p>

            <div className="mt-5 flex items-center justify-between border-t border-emerald-400/10 pt-3">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <Database className="h-3.5 w-3.5" /> fetched live
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-300 transition group-hover:gap-2">
                Convene <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] px-4 py-3 text-[12px] text-slate-400">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <span>
          The open tier gives real demographics, diagnosis, AJCC stage and somatic variants — but <span className="text-slate-200">no free-text
          pathology/radiology reports, no ECOG, no PD-L1/TMB/MSI, and no labs or medications</span>. CADUCEUS marks those as
          “not available” and never fabricates them. Live assembly hits several public APIs, so the first load can take a few seconds.
          For real ICU notes &amp; chest X-rays (MIMIC), PhysioNet credentialing + a CITI course are required (~1–2 weeks) — out of scope for this instant demo.
        </span>
      </div>
    </section>
  );
}
