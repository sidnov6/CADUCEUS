import { getJSON } from "@/lib/live/http";

// ============================================================================
// openFDA client — FDA Structured Product Labels + FAERS adverse-event counts.
// Keyless (240 req/min, 1000/day per IP). Per the recon: query by generic_name,
// missing fields mean "none" (not error), and FAERS counts MUST use the .exact
// suffix. The label full-text drug_interactions field is NOT a reliable pairwise
// signal, so we use it only for per-drug toxicity/contraindications.
// ============================================================================

const BASE = "https://api.fda.gov/drug";

export interface DrugLabel {
  drug: string;
  boxedWarning?: string;
  warnings?: string;
  contraindications?: string;
  adverseReactions?: string;
  indications?: string;
  effectiveTime?: string;
  setId?: string;
}

function clip(s: string | undefined, n = 320): string | undefined {
  if (!s) return undefined;
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n).replace(/[,;:]?\s+\S*$/, "") + "…" : t;
}

interface LabelHit {
  boxed_warning?: string[];
  warnings_and_cautions?: string[];
  warnings?: string[];
  contraindications?: string[];
  adverse_reactions?: string[];
  indications_and_usage?: string[];
  effective_time?: string;
  set_id?: string;
}

export async function drugLabel(generic: string): Promise<DrugLabel | null> {
  const q = encodeURIComponent(`openfda.generic_name:"${generic}"`);
  const res = await getJSON<{ results?: LabelHit[] }>(`${BASE}/label.json?search=${q}&limit=1`);
  const r = res?.results?.[0];
  if (!r) return null;
  return {
    drug: generic,
    boxedWarning: clip(r.boxed_warning?.[0], 400),
    warnings: clip((r.warnings_and_cautions ?? r.warnings)?.[0], 360),
    contraindications: clip(r.contraindications?.[0], 300),
    adverseReactions: clip(r.adverse_reactions?.[0], 300),
    indications: clip(r.indications_and_usage?.[0], 300),
    effectiveTime: r.effective_time,
    setId: r.set_id,
  };
}

// Terms that are reporting artefacts rather than informative adverse events.
const FAERS_NOISE = new Set([
  "DEATH",
  "OFF LABEL USE",
  "DRUG INEFFECTIVE",
  "PRODUCT USE ISSUE",
  "DISEASE PROGRESSION",
  "MALIGNANT NEOPLASM PROGRESSION",
  "NEOPLASM PROGRESSION",
  "PRODUCT DOSE OMISSION ISSUE",
  "DRUG INTERACTION",
  "GENERAL PHYSICAL HEALTH DETERIORATION",
  "CONDITION AGGRAVATED",
  "TREATMENT FAILURE",
  "NO ADVERSE EVENT",
]);

export async function faersTop(generic: string, n = 8): Promise<{ term: string; count: number }[]> {
  const q = encodeURIComponent(`patient.drug.openfda.generic_name:"${generic}"`);
  const url = `${BASE}/event.json?search=${q}&count=patient.reaction.reactionmeddrapt.exact`;
  const res = await getJSON<{ results?: { term: string; count: number }[] }>(url);
  const rows = res?.results ?? [];
  return rows
    .filter((r) => !FAERS_NOISE.has(r.term.toUpperCase()))
    .slice(0, n)
    .map((r) => ({ term: titleCase(r.term), count: r.count }));
}

function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
