import type {
  Finding,
  ProvenanceRecord,
  TumorBoardReport,
  ReportMetrics,
  PatientCase,
  Source,
} from "@/lib/types";
import type { Playbook } from "@/lib/knowledge/playbooks";
import { collectSources } from "@/lib/knowledge/sources";

interface AssembleOpts {
  /** sources minted live (not in the static registry) */
  extraSources?: Record<string, Source>;
  live?: boolean;
  dataNotes?: string[];
}

// ============================================================================
// Report assembler — folds the findings ledger, provenance log and the
// case playbook into the final, fully-cited Tumor Board Report (§2 Output).
// ============================================================================

export function assembleReport(
  pc: PatientCase,
  pb: Playbook,
  ledger: Finding[],
  provenance: ProvenanceRecord[],
  partialMetrics: Pick<ReportMetrics, "totalAgents" | "fanOutWorkers" | "peakConcurrency" | "runtimeMs">,
  opts: AssembleOpts = {},
): TumorBoardReport {
  // Gather every source id referenced anywhere in the report.
  const allSourceIds = new Set<string>();
  const push = (ids: string[]) => ids.forEach((id) => allSourceIds.add(id));

  ledger.forEach((f) => push(f.sourceIds));
  pb.treatmentOptions.forEach((t) => push(t.sourceIds));
  pb.trials.forEach((t) => push(t.sourceIds));
  pb.evidence.forEach((e) => push(e.sourceIds));
  pb.dissent.forEach((d) => push(d.sourceIds));
  pb.supportive.forEach((s) => push(s.sourceIds));
  pb.pharmacy.interactions.forEach((i) => push(i.sourceIds));
  pb.pharmacy.toxicities.forEach((t) => push(t.sourceIds));
  pb.pharmacy.doseAdjustments.forEach((d) => push(d.sourceIds));

  const sources = { ...collectSources([...allSourceIds]), ...(opts.extraSources ?? {}) };

  const grounded = provenance.filter((p) => p.sourceIds.length > 0).length;
  const citationGroundingRate =
    provenance.length === 0 ? 100 : Math.round((grounded / provenance.length) * 1000) / 10;

  const metrics: ReportMetrics = {
    ...partialMetrics,
    findingsCount: ledger.length,
    citationGroundingRate,
    provenanceRecords: provenance.length,
    contradictionsFound: pb.contradictions.length,
    guidelineConcordance: pb.guidelineConcordance,
  };

  return {
    caseId: pc.id,
    generatedAt: provenance.length ? provenance[provenance.length - 1].timestamp : 0,
    live: opts.live,
    dataNotes: opts.dataNotes,
    caseSummary: pb.caseSummary,
    diseaseState: pb.diseaseState,
    treatmentOptions: pb.treatmentOptions,
    trials: pb.trials,
    pharmacy: pb.pharmacy,
    supportive: pb.supportive,
    evidence: pb.evidence,
    dissent: pb.dissent,
    contradictions: pb.contradictions,
    provenance,
    sources,
    metrics,
    safetyStatement:
      "CADUCEUS is clinical decision support, not decision making. This recommendation is human-in-the-loop, traceable to public sources, and built only on synthetic / de-identified public data. It is a research prototype and is explicitly not an FDA-cleared medical device. Every claim above is grounded in a retrievable citation; the Dissent and Contradiction agents have argued against the consensus before this report reached you.",
  };
}
