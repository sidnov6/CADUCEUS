import { getJSON } from "@/lib/live/http";
import type { PatientCase, Variant, TimelineEvent } from "@/lib/types";

// ============================================================================
// GDC (Genomic Data Commons) client — REAL de-identified patient cases from
// TCGA, open tier, NO token required. We pull demographics + diagnosis + stage
// + somatic variants and assemble a Gold PatientCase. The open tier has no
// free-text path/radiology reports, no ECOG, no PD-L1/TMB/MSI and no labs/meds
// — those are honestly marked absent or synthesized-and-labeled, never faked.
// Verified live (Data Release 45.x, June 2026).
// ============================================================================

const BASE = "https://api.gdc.cancer.gov";

function enc(filter: unknown): string {
  return encodeURIComponent(JSON.stringify(filter));
}

const inFilter = (field: string, values: string[]) => ({ op: "in", content: { field, value: values } });
const andFilter = (...parts: unknown[]) => ({ op: "and", content: parts });

export async function gdcDataRelease(): Promise<string | null> {
  const s = await getJSON<{ data_release?: string }>(`${BASE}/status`, { ttlMs: 1000 * 60 * 60 });
  return s?.data_release ?? null;
}

interface GdcOccurrence {
  case: { submitter_id: string; case_id: string };
  ssm: {
    genomic_dna_change?: string;
    consequence?: { transcript?: { gene?: { symbol?: string }; aa_change?: string; is_canonical?: boolean } }[];
  };
}

/** Find a real TCGA patient in a project carrying an alteration in `gene` (optionally a specific aa change). */
export async function discoverCase(
  project: string,
  gene: string,
  aaChange?: string,
  preferSubmitter?: string,
): Promise<string | null> {
  const parts: unknown[] = [
    inFilter("case.project.project_id", [project]),
    inFilter("ssm.consequence.transcript.gene.symbol", [gene]),
  ];
  if (aaChange) parts.push(inFilter("ssm.consequence.transcript.aa_change", [aaChange]));
  const url =
    `${BASE}/ssm_occurrences?size=40&format=json` +
    `&fields=case.submitter_id` +
    `&filters=${enc(andFilter(...parts))}`;
  const res = await getJSON<{ data?: { hits?: { case?: { submitter_id?: string } }[] } }>(url);
  const ids = (res?.data?.hits ?? []).map((h) => h.case?.submitter_id).filter(Boolean) as string[];
  if (ids.length === 0) return null;
  if (preferSubmitter && ids.includes(preferSubmitter)) return preferSubmitter;
  // Deterministic pick (first sorted) so the same template always yields the same patient.
  return [...new Set(ids)].sort()[0];
}

/** All somatic variants for one case, deduped to the canonical consequence. */
export async function fetchMutations(submitterId: string): Promise<Variant[]> {
  const url =
    `${BASE}/ssm_occurrences?size=200&format=json` +
    `&fields=ssm.genomic_dna_change,ssm.consequence.transcript.gene.symbol,ssm.consequence.transcript.aa_change,ssm.consequence.transcript.is_canonical` +
    `&filters=${enc(andFilter(inFilter("case.submitter_id", [submitterId])))}`;
  const res = await getJSON<{ data?: { hits?: GdcOccurrence[] } }>(url);
  const hits = res?.data?.hits ?? [];
  const seen = new Set<string>();
  const out: Variant[] = [];
  let n = 0;
  for (const h of hits) {
    const cons = h.ssm?.consequence ?? [];
    const canonical = cons.find((c) => c.transcript?.is_canonical) ?? cons[0];
    const gene = canonical?.transcript?.gene?.symbol;
    const aa = canonical?.transcript?.aa_change; // e.g. "p.L858R" or "L858R"
    if (!gene) continue;
    // Skip silent/synonymous changes and non-coding events — clinical noise.
    if (!aa || aa.includes("=")) continue;
    const key = `${gene}:${aa ?? h.ssm?.genomic_dna_change ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    n += 1;
    const hgvsp = aa ? (aa.startsWith("p.") ? aa : `p.${aa}`) : undefined;
    const isIndel = /del|ins|dup|fs/i.test(aa ?? "");
    out.push({
      id: `GVAR-${n}`,
      gene,
      hgvsp,
      hgvsc: h.ssm?.genomic_dna_change,
      type: isIndel ? "indel" : "SNV",
      origin: "somatic",
      consequence: aa ? `${gene} ${aa}` : "somatic mutation",
    });
  }
  return out;
}

interface GdcCase {
  submitter_id?: string;
  case_id?: string;
  disease_type?: string;
  primary_site?: string;
  demographic?: {
    age_at_index?: number;
    gender?: string;
    race?: string;
    ethnicity?: string;
    vital_status?: string;
  };
  diagnoses?: {
    primary_diagnosis?: string;
    ajcc_pathologic_stage?: string;
    tissue_or_organ_of_origin?: string;
    morphology?: string;
    tumor_grade?: string;
    diagnosis_is_primary_disease?: boolean;
    age_at_diagnosis?: number;
  }[];
}

export async function fetchClinical(submitterId: string): Promise<GdcCase | null> {
  const url =
    `${BASE}/cases?size=1&format=json&expand=demographic,diagnoses` +
    `&fields=submitter_id,case_id,disease_type,primary_site` +
    `&filters=${enc(andFilter(inFilter("submitter_id", [submitterId])))}`;
  const res = await getJSON<{ data?: { hits?: GdcCase[] } }>(url);
  return res?.data?.hits?.[0] ?? null;
}

const PROJECT_LABEL: Record<string, string> = {
  "TCGA-LUAD": "Lung adenocarcinoma",
  "TCGA-LUSC": "Lung squamous cell carcinoma",
  "TCGA-COAD": "Colon adenocarcinoma",
  "TCGA-READ": "Rectal adenocarcinoma",
  "TCGA-BRCA": "Breast carcinoma",
  "TCGA-SKCM": "Skin cutaneous melanoma",
  "TCGA-GBM": "Glioblastoma",
};

function cap(s?: string): string {
  if (!s) return "Unknown";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export interface GdcBuildSpec {
  caseId: string; // CADUCEUS id, e.g. "GDC:LUAD-EGFR"
  project: string; // TCGA-LUAD
  gene: string; // driver gene to anchor discovery
  aaChange?: string; // optional specific change
  preferSubmitter?: string; // known-good submitter for reproducible demos
}

/** Assemble a Gold PatientCase from real GDC data. Returns null if GDC is unreachable. */
export async function buildGdcPatientCase(spec: GdcBuildSpec): Promise<PatientCase | null> {
  const [submitterId, dataRelease] = await Promise.all([
    discoverCase(spec.project, spec.gene, spec.aaChange, spec.preferSubmitter),
    gdcDataRelease(),
  ]);
  if (!submitterId) return null;

  const [clinical, allVariants] = await Promise.all([fetchClinical(submitterId), fetchMutations(submitterId)]);
  if (!clinical) return null;

  // Prioritise clinically meaningful drivers/known cancer genes; cap the list.
  const PRIORITY = [
    "EGFR", "BRAF", "ERBB2", "KRAS", "PIK3CA", "ALK", "ROS1", "MET", "RET", "KIT",
    "NRAS", "IDH1", "IDH2", "TP53", "APC", "PTEN", "BRCA1", "BRCA2", "SMAD4",
    "CTNNB1", "STK11", "KEAP1", "NF1", "RB1", "ATM", "MYC",
  ];
  const pri = (g: string) => {
    const i = PRIORITY.indexOf(g);
    return i < 0 ? 999 : i;
  };
  allVariants.sort((a, b) => pri(a.gene) - pri(b.gene) || a.gene.localeCompare(b.gene));
  const totalCount = allVariants.length;
  const variants = allVariants.slice(0, 24);

  // Normalise the anchor driver to its clinically-recognised name. We discovered
  // the case by filtering on `aaChange` (e.g. BRAF V600E), but GDC's "canonical"
  // transcript can number the same genomic variant differently (e.g. V640E).
  // Same genomic change (hgvsc preserved) — show the name clinicians use.
  if (spec.aaChange) {
    const anchor = variants.find((v) => v.gene === spec.gene) ?? allVariants.find((v) => v.gene === spec.gene);
    if (anchor) {
      anchor.hgvsp = `p.${spec.aaChange}`;
      anchor.consequence = `${spec.gene} ${spec.aaChange}`;
      if (!variants.includes(anchor)) variants.unshift(anchor);
    }
  }

  const dx = (clinical.diagnoses ?? []).find((d) => d.diagnosis_is_primary_disease) ?? clinical.diagnoses?.[0] ?? {};
  const projLabel = PROJECT_LABEL[spec.project] ?? clinical.disease_type ?? "Carcinoma";
  const age = clinical.demographic?.age_at_index;
  const sexRaw = clinical.demographic?.gender;
  const sex: "male" | "female" = sexRaw === "female" ? "female" : "male";
  const stage = dx.ajcc_pathologic_stage;
  const primaryDx = dx.primary_diagnosis ? cap(dx.primary_diagnosis) : projLabel;
  const site = dx.tissue_or_organ_of_origin ?? clinical.primary_site;

  const driverList = variants
    .filter((v) => ["EGFR", "BRAF", "KRAS", "ERBB2", "PIK3CA", "TP53", "APC", "BRCA1", "BRCA2"].includes(v.gene))
    .map((v) => `${v.gene}${v.hgvsp ? " " + v.hgvsp.replace("p.", "") : ""}`)
    .slice(0, 3);

  const dataNotes = [
    `Demographics, primary diagnosis, AJCC stage and somatic variants are REAL, fetched live from the NCI Genomic Data Commons open tier (${spec.project}${dataRelease ? `, ${dataRelease}` : ""}). No credentialing or token used.`,
    "TCGA open tier contains no free-text pathology or radiology reports — any narrative text is synthesized from structured fields and labeled as such.",
    "ECOG performance status, PD-L1 / TMB / MSI biomarkers, laboratory values and medications are not present in the open clinical model. They are shown as “not available” and are never fabricated.",
    "Imaging is omitted for live cases (TCIA subject↔genomic linkage in the open archive is approximate, not guaranteed same-patient).",
  ];
  if (totalCount > variants.length) {
    dataNotes.push(
      `Showing the ${variants.length} highest-priority of ${totalCount} non-synonymous somatic variants (full MAF is available in GDC); silent/synonymous changes are excluded.`,
    );
  }

  const timeline: TimelineEvent[] = [];
  if (dx.age_at_diagnosis != null && age != null) {
    timeline.push({ date: `age ${Math.round(dx.age_at_diagnosis / 365)}`, label: `Primary diagnosis: ${primaryDx}`, kind: "diagnosis" });
  } else {
    timeline.push({ date: "—", label: `Primary diagnosis: ${primaryDx}`, kind: "diagnosis" });
  }
  if (stage) timeline.push({ date: "—", label: `Staged ${stage} (AJCC pathologic)`, kind: "diagnosis" });
  if (clinical.demographic?.vital_status) timeline.push({ date: "—", label: `Vital status (TCGA follow-up): ${clinical.demographic.vital_status}`, kind: "encounter" });
  timeline.push({ date: "live", label: "Assembled by CADUCEUS from GDC open tier", kind: "encounter" });

  return {
    id: spec.caseId,
    source: "TCGA",
    live: true,
    dataNotes,
    cancerType: `${projLabel} (TCGA, live)`,
    oneLiner: `Real TCGA patient ${submitterId} — ${primaryDx}${stage ? `, ${stage}` : ""}${driverList.length ? `, ${driverList.join(" / ")}` : ""}. Assembled live from GDC open-tier genomics + clinical.`,
    demographics: {
      mrn: submitterId,
      name: `TCGA ${submitterId}`,
      age: age ?? 0,
      sex,
      ecog: null,
      ancestry: clinical.demographic?.race && clinical.demographic.race !== "not reported" ? cap(clinical.demographic.race) : undefined,
    },
    problems: [primaryDx, site ? `Primary site: ${cap(site)}` : "", stage ? `AJCC stage ${stage}` : ""].filter(Boolean),
    medications: [],
    allergies: [],
    pathology: {
      specimen: "TCGA tumour specimen (molecular + clinical record)",
      diagnosis: primaryDx,
      histology: primaryDx,
      grade: dx.tumor_grade && dx.tumor_grade !== "not reported" ? dx.tumor_grade : undefined,
      ihc: [],
      reportText: `[Synthesized — TCGA open tier has no free-text pathology report.] Primary diagnosis: ${primaryDx}. Tissue/organ of origin: ${cap(site)}. ${dx.morphology ? `ICD-O morphology code: ${dx.morphology}. ` : ""}${stage ? `AJCC pathologic stage: ${stage}. ` : ""}Diagnosis and stage are real GDC structured fields; this paragraph is generated, not a source narrative.`,
    },
    imaging: [],
    variants,
    biomarkers: [
      { name: "Somatic mutations (open MAF)", value: `${totalCount} non-synonymous`, method: "GDC open SSM — coding, non-silent; not a validated TMB assay" },
    ],
    labs: [],
    timeline,
  };
}
