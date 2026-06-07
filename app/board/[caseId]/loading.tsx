import { CaduceusMark } from "@/components/Logo";

export default function BoardLoading() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
      <div className="relative mb-6">
        <CaduceusMark className="h-16 w-16" animated />
        <div className="pointer-events-none absolute inset-0 -z-10 animate-pulse-ring rounded-full bg-vital-400/20" />
      </div>
      <h1 className="text-base font-semibold text-slate-100">Assembling the patient case…</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        Fetching real, de-identified data live from the NCI Genomic Data Commons and annotating variants against
        CIViC, openFDA, ClinicalTrials.gov and Europe PMC.
      </p>
      <div className="mt-5 flex items-center gap-1.5 text-[11px] text-slate-600">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-vital-400" /> live · keyless · free public APIs
      </div>
    </div>
  );
}
