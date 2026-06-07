import type { Department, EvidenceGrade, FindingSeverity, SourceKind } from "@/lib/types";

// ============================================================================
// UI style maps. Class strings are written out as literals so Tailwind's
// content scanner generates them (no dynamic `bg-${x}` interpolation).
// ============================================================================

export interface DeptStyle {
  label: string;
  text: string;
  dot: string;
  soft: string; // soft bg
  border: string;
  glow: string; // box-shadow color via ring
  hex: string;
}

export const DEPT_STYLE: Record<Department, DeptStyle> = {
  Orchestration: { label: "Orchestration", text: "text-caduceus-300", dot: "bg-caduceus-400", soft: "bg-caduceus-400/10", border: "border-caduceus-400/30", glow: "shadow-caduceus-400/40", hex: "#e3a730" },
  Intake: { label: "Intake", text: "text-vital-300", dot: "bg-vital-400", soft: "bg-vital-400/10", border: "border-vital-400/30", glow: "shadow-vital-400/40", hex: "#22c3dd" },
  Pathology: { label: "Pathology", text: "text-rose-300", dot: "bg-rose-400", soft: "bg-rose-400/10", border: "border-rose-400/30", glow: "shadow-rose-400/40", hex: "#fb7185" },
  Radiology: { label: "Radiology", text: "text-sky-300", dot: "bg-sky-400", soft: "bg-sky-400/10", border: "border-sky-400/30", glow: "shadow-sky-400/40", hex: "#38bdf8" },
  Molecular: { label: "Molecular", text: "text-violet-300", dot: "bg-violet-400", soft: "bg-violet-400/10", border: "border-violet-400/30", glow: "shadow-violet-400/40", hex: "#a78bfa" },
  Labs: { label: "Labs", text: "text-emerald-300", dot: "bg-emerald-400", soft: "bg-emerald-400/10", border: "border-emerald-400/30", glow: "shadow-emerald-400/40", hex: "#34d399" },
  Decision: { label: "Decision", text: "text-amber-300", dot: "bg-amber-400", soft: "bg-amber-400/10", border: "border-amber-400/30", glow: "shadow-amber-400/40", hex: "#fbbf24" },
  Pharmacy: { label: "Pharmacy", text: "text-orange-300", dot: "bg-orange-400", soft: "bg-orange-400/10", border: "border-orange-400/30", glow: "shadow-orange-400/40", hex: "#fb923c" },
  Trials: { label: "Trials", text: "text-cyan-300", dot: "bg-cyan-400", soft: "bg-cyan-400/10", border: "border-cyan-400/30", glow: "shadow-cyan-400/40", hex: "#22d3ee" },
  Evidence: { label: "Evidence", text: "text-indigo-300", dot: "bg-indigo-400", soft: "bg-indigo-400/10", border: "border-indigo-400/30", glow: "shadow-indigo-400/40", hex: "#818cf8" },
  Supportive: { label: "Supportive", text: "text-teal-300", dot: "bg-teal-400", soft: "bg-teal-400/10", border: "border-teal-400/30", glow: "shadow-teal-400/40", hex: "#2dd4bf" },
  Synthesis: { label: "Synthesis", text: "text-caduceus-300", dot: "bg-caduceus-400", soft: "bg-caduceus-400/10", border: "border-caduceus-400/30", glow: "shadow-caduceus-400/40", hex: "#e3a730" },
};

export const SEVERITY_STYLE: Record<FindingSeverity, { text: string; dot: string; soft: string }> = {
  info: { text: "text-slate-300", dot: "bg-slate-400", soft: "bg-slate-400/10" },
  notable: { text: "text-vital-300", dot: "bg-vital-400", soft: "bg-vital-400/10" },
  warning: { text: "text-amber-300", dot: "bg-amber-400", soft: "bg-amber-400/10" },
  critical: { text: "text-rose-300", dot: "bg-rose-400", soft: "bg-rose-400/10" },
};

export const GRADE_STYLE: Record<EvidenceGrade, { label: string; cls: string }> = {
  A: { label: "Grade A", cls: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30" },
  B: { label: "Grade B", cls: "bg-vital-400/15 text-vital-300 border-vital-400/30" },
  C: { label: "Grade C", cls: "bg-amber-400/15 text-amber-300 border-amber-400/30" },
  D: { label: "Grade D", cls: "bg-rose-400/15 text-rose-300 border-rose-400/30" },
};

export const SOURCE_STYLE: Record<SourceKind, string> = {
  CIViC: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
  ClinVar: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
  DGIdb: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
  PharmGKB: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
  openFDA: "text-orange-300 border-orange-400/30 bg-orange-400/10",
  DailyMed: "text-orange-300 border-orange-400/30 bg-orange-400/10",
  RxNorm: "text-orange-300 border-orange-400/30 bg-orange-400/10",
  PubMed: "text-indigo-300 border-indigo-400/30 bg-indigo-400/10",
  PMC: "text-indigo-300 border-indigo-400/30 bg-indigo-400/10",
  "NCI-PDQ": "text-caduceus-300 border-caduceus-400/30 bg-caduceus-400/10",
  ASCO: "text-caduceus-300 border-caduceus-400/30 bg-caduceus-400/10",
  ESMO: "text-caduceus-300 border-caduceus-400/30 bg-caduceus-400/10",
  "ClinicalTrials.gov": "text-cyan-300 border-cyan-400/30 bg-cyan-400/10",
  Synthea: "text-slate-300 border-slate-400/30 bg-slate-400/10",
  MIMIC: "text-slate-300 border-slate-400/30 bg-slate-400/10",
  TCGA: "text-violet-300 border-violet-400/30 bg-violet-400/10",
  TCIA: "text-sky-300 border-sky-400/30 bg-sky-400/10",
  SNOMED: "text-slate-300 border-slate-400/30 bg-slate-400/10",
  LOINC: "text-slate-300 border-slate-400/30 bg-slate-400/10",
};

export const INTERACTION_STYLE: Record<string, string> = {
  minor: "text-slate-300 border-slate-400/30 bg-slate-400/10",
  moderate: "text-amber-300 border-amber-400/30 bg-amber-400/10",
  major: "text-orange-300 border-orange-400/30 bg-orange-400/10",
  contraindicated: "text-rose-300 border-rose-400/30 bg-rose-400/10",
};

export function gradeColor(g: EvidenceGrade) {
  return GRADE_STYLE[g]?.cls ?? GRADE_STYLE.D.cls;
}
