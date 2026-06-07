import { getJSON } from "@/lib/live/http";

// ============================================================================
// CIViC client — expert-curated clinical interpretation of cancer variants
// (CC0 public domain, keyless GraphQL). The primary actionability source:
// variant -> sensitising / resistant therapies with an A–E evidence level and
// a real PubMed citation. Verified live June 2026.
// ============================================================================

const GRAPHQL = "https://civicdb.org/api/graphql";

async function gql<T = any>(query: string): Promise<T | null> {
  const res = await getJSON<{ data?: T }>(GRAPHQL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query }),
    timeoutMs: 15000,
  });
  return res?.data ?? null;
}

export type CivicRelation = "sensitizes" | "resistant" | "other";

export interface CivicEvidence {
  eid: number;
  level: string; // A–E
  significance: string;
  rating: number;
  relation: CivicRelation;
  disease: string;
  therapies: string[];
  pmid?: string;
  url: string;
}

export interface CivicResult {
  gene: string;
  variantName: string;
  variantId: number | null;
  evidence: CivicEvidence[];
}

function relationFromSignificance(sig: string): CivicRelation {
  if (sig === "SENSITIVITYRESPONSE") return "sensitizes";
  if (sig === "RESISTANCE" || sig === "REDUCED_SENSITIVITY") return "resistant";
  return "other";
}

function esc(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

async function resolveVariantId(gene: string, candidates: string[]): Promise<{ id: number; name: string } | null> {
  for (const cand of candidates) {
    if (!cand) continue;
    const data = await gql<{ variants: { nodes: { id: number; name: string; feature: { name: string } }[] } }>(
      `{ variants(name: "${esc(cand)}", first: 20) { nodes { id name feature { name } } } }`,
    );
    const nodes = data?.variants?.nodes ?? [];
    // Prefer an exact (gene, name) match, then any node for the right gene.
    const exact = nodes.find((n) => n.feature?.name?.toUpperCase() === gene.toUpperCase() && n.name.toUpperCase() === cand.toUpperCase());
    const byGene = nodes.find((n) => n.feature?.name?.toUpperCase() === gene.toUpperCase());
    const hit = exact ?? byGene;
    if (hit) return { id: hit.id, name: hit.name };
  }
  return null;
}

/** Build the list of CIViC variant-name candidates from a GDC-style aa change. */
function variantNameCandidates(gene: string, aaChange?: string): string[] {
  const out: string[] = [];
  if (aaChange) {
    const short = aaChange.replace(/^p\./, "");
    out.push(short);
    if (/del/i.test(short)) out.push("Exon 19 Deletion", "Exon 19 Deletions");
    if (/ins|dup/i.test(short)) out.push("Exon 20 Insertion");
  }
  // Common gene-level fallbacks for our cohorts.
  if (gene === "ERBB2") out.push("Amplification", "AMPLIFICATION");
  if (gene === "EGFR" && !aaChange) out.push("Exon 19 Deletion", "L858R");
  return out;
}

export async function civicActionability(gene: string, aaChange?: string): Promise<CivicResult> {
  const candidates = variantNameCandidates(gene, aaChange);
  const resolved = await resolveVariantId(gene, candidates);
  const variantName = resolved?.name ?? (aaChange ? aaChange.replace(/^p\./, "") : gene);
  if (!resolved) return { gene, variantName, variantId: null, evidence: [] };

  const data = await gql<{
    evidenceItems: {
      nodes: {
        id: number;
        evidenceLevel: string;
        significance: string;
        evidenceRating: number | null;
        disease: { name: string } | null;
        therapies: { name: string }[];
        source: { citationId: string; sourceType: string } | null;
      }[];
    };
  }>(
    `{ evidenceItems(variantId: ${resolved.id}, evidenceType: PREDICTIVE, status: ACCEPTED, first: 15, sortBy:{column: EVIDENCE_RATING, direction: DESC}) { nodes { id evidenceLevel significance evidenceRating disease { name } therapies { name } source { citationId sourceType } } } }`,
  );

  const evidence: CivicEvidence[] = (data?.evidenceItems?.nodes ?? [])
    .filter((n) => (n.therapies ?? []).length > 0)
    .map((n) => ({
      eid: n.id,
      level: n.evidenceLevel,
      significance: n.significance,
      rating: n.evidenceRating ?? 0,
      relation: relationFromSignificance(n.significance),
      disease: n.disease?.name ?? "—",
      therapies: (n.therapies ?? []).map((t) => t.name),
      pmid: n.source?.sourceType === "PUBMED" ? n.source.citationId : undefined,
      url: `https://civicdb.org/evidence/${n.id}`,
    }));

  return { gene, variantName, variantId: resolved.id, evidence };
}
