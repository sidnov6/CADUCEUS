import Link from "next/link";
import { ArrowRight, ShieldCheck, GitBranch, Activity } from "lucide-react";
import { CaduceusMark } from "@/components/Logo";

function HeartbeatLine() {
  return (
    <svg viewBox="0 0 600 60" className="ekg-line h-10 w-full" preserveAspectRatio="none">
      <path
        d="M0 30 H180 l12 -20 l14 40 l12 -34 l10 24 H320 l14 -26 l16 44 l12 -18 H600"
        fill="none"
        stroke="url(#hb)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <animate attributeName="stroke-dasharray" from="0 1200" to="1200 0" dur="2.6s" repeatCount="indefinite" />
      </path>
      <defs>
        <linearGradient id="hb" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22c3dd" stopOpacity="0" />
          <stop offset="0.5" stopColor="#54dcf0" />
          <stop offset="1" stopColor="#22c3dd" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Hero({ stats }: { stats: { label: string; value: string }[] }) {
  return (
    <section className="relative mx-auto max-w-6xl px-6 pt-16 sm:pt-24">
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-7">
          <CaduceusMark className="h-20 w-20" animated />
          <div className="pointer-events-none absolute inset-0 -z-10 animate-pulse-ring rounded-full bg-vital-400/20" />
        </div>

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-slate-300">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-vital-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-vital-400" />
          </span>
          System Architecture · v1.0 · Research Prototype
        </div>

        <h1 className="max-w-4xl text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-slate-50 sm:text-6xl">
          A <span className="text-gradient">virtual molecular</span>
          <br /> tumor board.
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-slate-400">
          Give it a full oncology case — pathology, radiology, genomics, labs and clinical notes —
          and <span className="text-slate-200">55+ specialist agents</span> deliberate in parallel to
          produce a fully-cited, guideline-concordant treatment recommendation with documented dissent.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="#cases"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-vital-500 to-vital-400 px-5 py-3 text-sm font-semibold text-ink-900 shadow-lg shadow-vital-500/20 transition hover:shadow-vital-400/40"
          >
            Convene a board
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="#architecture"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/[0.06]"
          >
            <GitBranch className="h-4 w-4" /> Explore the architecture
          </Link>
        </div>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1 text-[11px] text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Decision support, not decision making · 100% free / synthetic / de-identified data
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-3xl opacity-60">
        <HeartbeatLine />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-center">
            <div className="flex items-center justify-center gap-1.5 text-3xl font-semibold tracking-tight text-slate-50 tabular-nums">
              <Activity className="h-4 w-4 text-vital-400/60" />
              {s.value}
            </div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
