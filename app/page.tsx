import Link from "next/link";
import {
  Shield,
  UserCheck,
  FileSearch,
  Swords,
  Lock,
  Award,
  Boxes,
} from "lucide-react";
import { Wordmark } from "@/components/Logo";
import { Hero } from "@/components/landing/Hero";
import { ArchitectureOverview } from "@/components/landing/ArchitectureOverview";
import { CaseGrid } from "@/components/landing/CaseGrid";
import { LiveCaseGrid } from "@/components/landing/LiveCaseGrid";
import { AGENTS } from "@/lib/agents/registry";

const PRINCIPLES = [
  { icon: Boxes, title: "Multimodal by construction", body: "Imaging, genomics and text are first-class inputs fused into a shared case state — not bolted on." },
  { icon: UserCheck, title: "Human-in-the-loop", body: "The graph pauses at defined checkpoints for clinician sign-off. CADUCEUS never decides." },
  { icon: FileSearch, title: "Provenance or it didn't happen", body: "A Citation Validator rejects any recommendation lacking a traceable source. No source, no statement." },
  { icon: Swords, title: "Adversarial self-check", body: "A Dissent / Red-Team agent and a Contradiction Checker attack the consensus before a human sees it." },
  { icon: Lock, title: "Privacy by design", body: "Synthetic for the demo; real data de-identified and credentialed. A De-identification Verifier guards against PHI leakage." },
  { icon: Award, title: "Graded evidence", body: "Recommendations carry levels of evidence (GRADE / NCI PDQ), not bare assertions." },
];

export default function Home() {
  const stats = [
    { label: "Specialist agents", value: `${AGENTS.length}` },
    { label: "Orchestration layers", value: "7" },
    { label: "Concurrent at peak", value: "40+" },
    { label: "Claims cited", value: "100%" },
  ];

  return (
    <main className="relative z-10 pb-28">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/[0.05] bg-ink-900/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Wordmark sub />
          <nav className="hidden items-center gap-7 text-sm text-slate-400 md:flex">
            <a href="#architecture" className="transition hover:text-slate-100">Architecture</a>
            <a href="#principles" className="transition hover:text-slate-100">Principles</a>
            <a href="#cases" className="transition hover:text-slate-100">Cases</a>
            <a href="#live" className="transition hover:text-emerald-300">Real patients</a>
            <Link
              href="/board/CADX-001"
              className="rounded-lg bg-white/[0.06] px-3 py-1.5 font-medium text-slate-100 transition hover:bg-white/10"
            >
              Launch board →
            </Link>
          </nav>
        </div>
      </header>

      <Hero stats={stats} />

      <ArchitectureOverview />

      {/* Principles */}
      <section id="principles" className="mx-auto mt-28 max-w-6xl px-6">
        <div className="mb-5">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-vital-400/80">Design principles</div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-100">Why a risk-conscious clinical leader leans forward</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 transition hover:border-white/10 hover:bg-white/[0.035]">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-vital-400/20 bg-vital-400/10 text-vital-300">
                <p.icon className="h-4 w-4" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-100">{p.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <CaseGrid />

      <LiveCaseGrid />

      {/* Footer / safety */}
      <footer className="mx-auto mt-28 max-w-6xl px-6">
        <div className="rounded-2xl border border-caduceus-400/15 bg-caduceus-400/[0.04] p-6">
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-caduceus-300" />
            <div>
              <h3 className="text-sm font-semibold text-caduceus-100">Regulatory framing & honest limitations</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                CADUCEUS is Software-as-a-Medical-Device clinical decision support — non-autonomous, human-in-the-loop,
                a research prototype, <span className="text-slate-200">not FDA-cleared and not for clinical use</span>. It is
                built only on synthetic + de-identified public data, not live EHR; its evidence is bounded by free
                sources (no NCCN / UpToDate). It requires clinical validation before any real-world use.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-slate-600 sm:flex-row">
          <Wordmark />
          <span>Built only on free, public, and synthetic data · v1.0 · 2026</span>
        </div>
      </footer>
    </main>
  );
}
