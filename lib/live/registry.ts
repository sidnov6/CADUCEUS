import type { PatientCase, Source } from "@/lib/types";
import type { Playbook } from "@/lib/knowledge/playbooks";
import { buildGdcPatientCase, type GdcBuildSpec } from "@/lib/live/gdc";
import { buildLivePlaybook } from "@/lib/live/casebuilder";

// ============================================================================
// Live (real-patient) case registry. Each template anchors discovery of a REAL
// TCGA patient carrying a driver alteration; the patient + a fully data-driven
// playbook are assembled live from GDC/CIViC/openFDA/ClinicalTrials.gov/EuropePMC.
// `preferSubmitter` pins a known-good patient so the demo is reproducible, with
// live discovery as the fallback if that id ever drops out of a data release.
// ============================================================================

export interface LiveCaseTemplate extends GdcBuildSpec {
  label: string;
  cancerType: string;
  driver: string;
  blurb: string;
}

export const LIVE_CASE_TEMPLATES: LiveCaseTemplate[] = [
  {
    caseId: "GDC-LUAD-EGFR",
    project: "TCGA-LUAD",
    gene: "EGFR",
    aaChange: "L858R",
    preferSubmitter: "TCGA-50-5944",
    label: "Lung adenocarcinoma · EGFR L858R",
    cancerType: "Lung adenocarcinoma (TCGA)",
    driver: "EGFR L858R",
    blurb: "A real TCGA-LUAD patient with an EGFR kinase-domain driver — the board derives EGFR-TKI options live from CIViC.",
  },
  {
    caseId: "GDC-COAD-BRAF",
    project: "TCGA-COAD",
    gene: "BRAF",
    aaChange: "V600E",
    preferSubmitter: "TCGA-D5-6534",
    label: "Colon adenocarcinoma · BRAF V600E",
    cancerType: "Colon adenocarcinoma (TCGA)",
    driver: "BRAF V600E",
    blurb: "A real TCGA-COAD patient with BRAF V600E — exercises the cross-disease evidence-transfer dissent (melanoma vs colorectal).",
  },
  {
    caseId: "GDC-BRCA-PIK3CA",
    project: "TCGA-BRCA",
    gene: "PIK3CA",
    aaChange: "H1047R",
    label: "Breast carcinoma · PIK3CA H1047R",
    cancerType: "Breast carcinoma (TCGA)",
    driver: "PIK3CA H1047R",
    blurb: "A real TCGA-BRCA patient with an activating PIK3CA hotspot — PI3K-pathway actionability surfaced from CIViC.",
  },
];

export function isLiveCaseId(id: string): boolean {
  return id.startsWith("GDC-");
}

export function getLiveTemplate(caseId: string): LiveCaseTemplate | undefined {
  return LIVE_CASE_TEMPLATES.find((t) => t.caseId === caseId);
}

export interface LiveBundle {
  pc: PatientCase;
  pb: Playbook;
  liveSources: Record<string, Source>;
}

// Short-lived server memo so the board page (needs pc) and the orchestrator
// (needs pb) don't each re-run the whole live assembly within one session.
interface CacheEntry {
  expires: number;
  bundle: LiveBundle;
}
const memo = new Map<string, CacheEntry>();
const TTL = 1000 * 60 * 10;

export async function getLiveCase(caseId: string): Promise<LiveBundle | null> {
  const hit = memo.get(caseId);
  if (hit && hit.expires > Date.now()) return hit.bundle;

  const tpl = getLiveTemplate(caseId);
  if (!tpl) return null;

  const pc = await buildGdcPatientCase(tpl);
  if (!pc) return null;

  const built = await buildLivePlaybook(pc);
  if (!built) return null;

  const bundle: LiveBundle = { pc, pb: built.pb, liveSources: built.liveSources };
  memo.set(caseId, { expires: Date.now() + TTL, bundle });
  return bundle;
}
