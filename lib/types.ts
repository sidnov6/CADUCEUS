// ============================================================================
// CADUCEUS — core type system
// The typed "blackboard" that is threaded through the agent graph, plus the
// findings ledger, provenance log, and the final Tumor Board Report shape.
// ============================================================================

// ----------------------------------------------------------------------------
// Sources & provenance  (§8 Knowledge & retrieval, §12 Citation Validator)
// ----------------------------------------------------------------------------

export type SourceKind =
  | "CIViC"
  | "ClinVar"
  | "DGIdb"
  | "PharmGKB"
  | "openFDA"
  | "DailyMed"
  | "RxNorm"
  | "PubMed"
  | "PMC"
  | "NCI-PDQ"
  | "ASCO"
  | "ESMO"
  | "ClinicalTrials.gov"
  | "Synthea"
  | "MIMIC"
  | "TCGA"
  | "TCIA"
  | "SNOMED"
  | "LOINC";

export interface Source {
  id: string; // stable citation id, e.g. "CIViC:EID#12"
  kind: SourceKind;
  title: string;
  detail?: string;
  url?: string;
  /** evidence the chunk actually supports — shown in the audit view */
  excerpt?: string;
  year?: number;
}

/** One row of the append-only provenance log: claim -> chunk -> source. */
export interface ProvenanceRecord {
  id: string;
  agentId: string;
  agentName: string;
  layer: number;
  claim: string;
  sourceIds: string[];
  /** validator verdict — null until the Citation Validator runs */
  validated: boolean | null;
  timestamp: number;
}

// ----------------------------------------------------------------------------
// Evidence grading  (§5 Evidence Grading Agent, GRADE / NCI PDQ levels)
// ----------------------------------------------------------------------------

export type EvidenceGrade = "A" | "B" | "C" | "D";
export type PdqLevel = "1" | "2" | "3" | "4" | "5"; // NCI PDQ 1 (strongest) → 5

export interface GradedEvidence {
  grade: EvidenceGrade;
  pdqLevel?: PdqLevel;
  rationale: string;
  sourceIds: string[];
}

// ----------------------------------------------------------------------------
// Patient case (Gold object)  (§9 Medallion → Gold unified Patient Case)
// ----------------------------------------------------------------------------

export interface Demographics {
  mrn: string;
  name: string;
  age: number;
  sex: "male" | "female";
  ecog: number | null; // performance status 0–4; null when not in the source (e.g. TCGA open tier)
  smokingStatus?: string;
  ancestry?: string;
}

export interface Variant {
  id: string;
  gene: string;
  hgvsp?: string; // protein-level HGVS, e.g. p.Glu746_Ala750del
  hgvsc?: string; // coding HGVS
  type: "SNV" | "indel" | "fusion" | "CNV" | "splice";
  vaf?: number; // variant allele fraction
  zygosity?: "heterozygous" | "homozygous";
  origin?: "somatic" | "germline" | "unknown";
  consequence?: string;
}

export interface LabResult {
  name: string;
  loinc?: string;
  value: number | string;
  unit?: string;
  refLow?: number;
  refHigh?: number;
  flag?: "low" | "high" | "critical" | "normal";
}

export interface ImagingStudy {
  id: string;
  modality: "CT" | "MRI" | "PET" | "CXR" | "US";
  bodyPart: string;
  date: string;
  reportText: string;
  /** optional VLM path — present only on the multimodal cases */
  imageUrl?: string;
}

export interface PathologyReport {
  specimen: string;
  diagnosis: string;
  histology: string;
  grade?: string;
  ihc: { marker: string; result: string }[];
  reportText: string;
}

export interface TimelineEvent {
  date: string;
  label: string;
  kind: "diagnosis" | "procedure" | "imaging" | "lab" | "treatment" | "encounter";
}

export interface PatientCase {
  id: string;
  source: "Synthea" | "MIMIC" | "TCGA" | "TCIA";
  /** true when assembled live from a real public dataset (e.g. GDC/TCGA) */
  live?: boolean;
  /** honest notes about fields synthesized or absent in the source tier */
  dataNotes?: string[];
  cancerType: string;
  oneLiner: string;
  demographics: Demographics;
  problems: string[];
  medications: { name: string; rxnorm?: string; indication?: string }[];
  allergies: string[];
  pathology: PathologyReport;
  imaging: ImagingStudy[];
  variants: Variant[];
  biomarkers: { name: string; value: string; method?: string }[]; // TMB/MSI/PD-L1...
  labs: LabResult[];
  timeline: TimelineEvent[];
}

// ----------------------------------------------------------------------------
// Findings ledger — what agents append to the blackboard
// ----------------------------------------------------------------------------

export type FindingSeverity = "info" | "notable" | "warning" | "critical";

export interface Finding {
  id: string;
  agentId: string;
  agentName: string;
  layer: number;
  /** short headline rendered in the live feed */
  headline: string;
  /** structured detail rendered in the report */
  detail: string;
  severity: FindingSeverity;
  sourceIds: string[];
  tags?: string[];
}

// ----------------------------------------------------------------------------
// Agent registry & runtime
// ----------------------------------------------------------------------------

export type AgentStatus = "idle" | "queued" | "running" | "done" | "blocked";

export interface AgentDef {
  id: string;
  name: string;
  layer: number; // 0..6
  department: Department;
  role: string; // one-line role from the architecture doc
  /** agents that must complete before this one starts (by id) */
  dependsOn?: string[];
  /** typical work duration in ms, used to model concurrency in the demo */
  cost?: number;
  /** if true, this agent spawns ephemeral workers (one per variant/trial/abstract) */
  fanOut?: "variant" | "trial" | "abstract";
}

export type Department =
  | "Orchestration"
  | "Intake"
  | "Pathology"
  | "Radiology"
  | "Molecular"
  | "Labs"
  | "Decision"
  | "Pharmacy"
  | "Trials"
  | "Evidence"
  | "Supportive"
  | "Synthesis";

export interface LayerDef {
  index: number;
  name: string;
  description: string;
}

// ----------------------------------------------------------------------------
// Live session events (streamed over SSE)
// ----------------------------------------------------------------------------

export type SessionEvent =
  | { type: "session.start"; caseId: string; totalAgents: number; timestamp: number }
  | { type: "agent.queued"; agentId: string; timestamp: number }
  | {
      type: "agent.start";
      agentId: string;
      concurrent: number;
      timestamp: number;
    }
  | {
      type: "agent.spawn";
      agentId: string; // parent
      worker: string; // ephemeral worker label
      timestamp: number;
    }
  | {
      type: "agent.finding";
      agentId: string;
      finding: Finding;
      timestamp: number;
    }
  | {
      type: "agent.done";
      agentId: string;
      findingCount: number;
      timestamp: number;
    }
  | {
      type: "checkpoint";
      id: string;
      label: string;
      detail: string;
      timestamp: number;
    }
  | { type: "phase"; layer: number; label: string; timestamp: number }
  | { type: "metric"; peakConcurrency: number; timestamp: number }
  | {
      type: "session.complete";
      report: TumorBoardReport;
      timestamp: number;
    };

// ----------------------------------------------------------------------------
// Tumor Board Report (§2 Output)
// ----------------------------------------------------------------------------

export interface TreatmentOption {
  rank: number;
  title: string;
  intent: "curative" | "palliative" | "neoadjuvant" | "adjuvant" | "maintenance";
  regimen: string;
  rationale: string;
  evidence: GradedEvidence;
  lineOfTherapy: string;
  targets?: string; // molecular target if applicable
  sourceIds: string[];
}

export interface TrialMatch {
  nctId: string;
  title: string;
  phase: string;
  matchScore: number; // 0–100
  status: string;
  rationale: string;
  eligibility: { criterion: string; met: boolean; note?: string }[];
  location: string;
  distanceMiles?: number;
  sourceIds: string[];
}

export interface InteractionFlag {
  severity: "minor" | "moderate" | "major" | "contraindicated";
  drugA: string;
  drugB: string;
  mechanism: string;
  management: string;
  sourceIds: string[];
}

export interface ToxicityProfile {
  drug: string;
  commonAEs: string[];
  seriousAEs: string[];
  monitoring: string[];
  sourceIds: string[];
}

export interface DoseAdjustment {
  drug: string;
  organ: "renal" | "hepatic";
  basis: string;
  recommendation: string;
  sourceIds: string[];
}

export interface PharmacyReview {
  interactions: InteractionFlag[];
  toxicities: ToxicityProfile[];
  doseAdjustments: DoseAdjustment[];
  contraindications: string[];
}

export interface SupportiveRec {
  domain: "Palliative" | "Nutrition" | "Psycho-oncology" | "Geriatric";
  recommendation: string;
  rationale: string;
  sourceIds: string[];
}

export interface DissentPoint {
  topic: string;
  minorityView: string;
  argument: string;
  raisedBy: string;
  sourceIds: string[];
}

export interface Contradiction {
  claim: string;
  conflictsWith: string;
  resolution: string;
  status: "flagged" | "resolved" | "surfaced-to-board";
}

export interface DiseaseState {
  primary: string;
  histology: string;
  stage: string;
  stageSystem: string;
  molecularProfile: string;
  biomarkerSummary: string;
  performanceStatus: string;
}

export interface EvidenceItem {
  citationId: string;
  finding: string;
  grade: EvidenceGrade;
  pdqLevel?: PdqLevel;
  sourceIds: string[];
}

export interface ReportMetrics {
  totalAgents: number;
  fanOutWorkers: number;
  peakConcurrency: number;
  findingsCount: number;
  citationGroundingRate: number; // % claims with a valid source (target ~100)
  provenanceRecords: number;
  contradictionsFound: number;
  guidelineConcordance: number; // % vs NCI PDQ
  runtimeMs: number;
}

export interface TumorBoardReport {
  caseId: string;
  generatedAt: number;
  /** true when the report was built from live public data rather than the curated playbook */
  live?: boolean;
  /** honest notes about derived/absent fields (shown in the report for live cases) */
  dataNotes?: string[];
  caseSummary: string;
  diseaseState: DiseaseState;
  treatmentOptions: TreatmentOption[];
  trials: TrialMatch[];
  pharmacy: PharmacyReview;
  supportive: SupportiveRec[];
  evidence: EvidenceItem[];
  dissent: DissentPoint[];
  contradictions: Contradiction[];
  provenance: ProvenanceRecord[];
  sources: Record<string, Source>;
  metrics: ReportMetrics;
  safetyStatement: string;
}
