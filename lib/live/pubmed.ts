import { getJSON } from "@/lib/live/http";

// ============================================================================
// Europe PMC client — one-call literature retrieval (PMID, title, journal,
// year, DOI, open-access flags, abstract) for the Evidence/Literature agents.
// Keyless. Mirrors PubMed/PMC content. Verified live June 2026.
// ============================================================================

const BASE = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";

export interface LitRecord {
  pmid?: string;
  title: string;
  journal?: string;
  year?: string;
  doi?: string;
  pmcid?: string;
  isOpenAccess: boolean;
  url: string;
}

interface EpmcResult {
  id?: string;
  pmid?: string;
  title?: string;
  journalTitle?: string;
  pubYear?: string;
  doi?: string;
  pmcid?: string;
  isOpenAccess?: string;
  source?: string;
}

export async function literature(query: string, n = 5): Promise<LitRecord[]> {
  const url =
    `${BASE}?query=${encodeURIComponent(query)}` +
    `&format=json&pageSize=${n}&resultType=core&sort=${encodeURIComponent("CITED desc")}`;
  const res = await getJSON<{ resultList?: { result?: EpmcResult[] } }>(url);
  const rows = res?.resultList?.result ?? [];
  return rows
    .filter((r) => r.title)
    .map((r) => {
      const pmid = r.pmid ?? (r.source === "MED" ? r.id : undefined);
      return {
        pmid,
        title: (r.title ?? "").replace(/\.$/, ""),
        journal: r.journalTitle || undefined,
        year: r.pubYear,
        doi: r.doi,
        pmcid: r.pmcid,
        isOpenAccess: r.isOpenAccess === "Y",
        url: pmid
          ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
          : r.doi
            ? `https://doi.org/${r.doi}`
            : "https://europepmc.org/",
      } satisfies LitRecord;
    });
}
