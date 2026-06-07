import type { PatientCase, TumorBoardReport } from "@/lib/types";

// ============================================================================
// Knowledge-graph projection — builds a gene / drug / disease / biomarker /
// trial graph from the case + report. Mirrors the §8 structured backbone
// (nodes = genes, variants, drugs, diseases; edges = targets, interacts_with,
// indicated_for) at the scale relevant to the single case under review.
// ============================================================================

export type GNodeType = "disease" | "gene" | "drug" | "biomarker" | "trial";

export interface GNode {
  id: string;
  label: string;
  type: GNodeType;
}

export interface GLink {
  source: string;
  target: string;
  kind: "altered_in" | "targets" | "interacts_with" | "indicated_for" | "evaluates";
  severity?: string;
}

export interface KGraph {
  nodes: GNode[];
  links: GLink[];
}

// Gene → drug (targets) relationships for the drugs used across our cases.
const GENE_DRUG: Record<string, string[]> = {
  EGFR: ["Osimertinib", "Amivantamab", "Lazertinib"],
  BRAF: ["Encorafenib"],
  ERBB2: ["Trastuzumab", "Pertuzumab", "Trastuzumab deruxtecan"],
  KRAS: [],
};

// Biomarker → drug (indicated_for) relationships.
const BIOMARKER_DRUG: Record<string, string[]> = {
  MSI: ["Pembrolizumab"],
  MMR: ["Pembrolizumab"],
  HER2: ["Trastuzumab", "Pertuzumab", "Trastuzumab deruxtecan"],
};

function shortDisease(pc: PatientCase): string {
  return pc.cancerType.split("(")[0].trim();
}

// Normalise a drug label to a single canonical agent name (strip parentheticals
// and "/ chemo"-style qualifiers) so the same drug collapses to one node.
function cleanDrug(s: string): string {
  return s.replace(/\(.*?\)/g, "").split("/")[0].trim();
}

export function buildKnowledgeGraph(pc: PatientCase, report: TumorBoardReport): KGraph {
  const nodes = new Map<string, GNode>();
  const links: GLink[] = [];
  const add = (n: GNode) => {
    if (!nodes.has(n.id)) nodes.set(n.id, n);
  };
  const linkKey = new Set<string>();
  const link = (l: GLink) => {
    const k = `${l.source}->${l.target}:${l.kind}`;
    if (linkKey.has(k)) return;
    if (!nodes.has(l.source) || !nodes.has(l.target)) return;
    linkKey.add(k);
    links.push(l);
  };

  // Disease (root)
  const dId = "disease";
  add({ id: dId, label: shortDisease(pc), type: "disease" });

  // Genes from variants
  for (const v of pc.variants) {
    const gid = `gene:${v.gene}`;
    add({ id: gid, label: v.gene, type: "gene" });
    link({ source: gid, target: dId, kind: "altered_in" });
  }

  // Biomarkers (the salient ones)
  const bioKeys: { match: string; label: string }[] = [
    { match: "HER2", label: "HER2" },
    { match: "MSI", label: "MSI-H" },
    { match: "MMR", label: "dMMR" },
    { match: "PD-L1", label: "PD-L1" },
    { match: "TMB", label: "TMB" },
  ];
  for (const b of pc.biomarkers) {
    for (const bk of bioKeys) {
      if (b.name.toUpperCase().includes(bk.match) || b.value.toUpperCase().includes(bk.match)) {
        const bid = `bio:${bk.label}`;
        add({ id: bid, label: bk.label, type: "biomarker" });
        link({ source: bid, target: dId, kind: "altered_in" });
      }
    }
  }

  // Drugs (from pharmacy toxicities + interactions + home meds involved)
  const drugSet = new Set<string>();
  for (const t of report.pharmacy.toxicities) {
    // split combos like "Trastuzumab / Pertuzumab" or "Encorafenib + Cetuximab (2L)"
    t.drug.replace(/\(.*?\)/g, "").split(/[/+]/).forEach((d) => {
      const name = d.trim();
      if (name) drugSet.add(name);
    });
  }
  for (const it of report.pharmacy.interactions) {
    [it.drugA, it.drugB].forEach((d) => {
      const name = cleanDrug(d);
      if (name) drugSet.add(name);
    });
  }
  for (const name of drugSet) {
    add({ id: `drug:${name}`, label: name, type: "drug" });
  }

  // Gene → drug (targets)
  for (const v of pc.variants) {
    const targets = GENE_DRUG[v.gene] ?? [];
    for (const drug of targets) {
      for (const name of drugSet) {
        if (name.toLowerCase().includes(drug.toLowerCase())) {
          link({ source: `gene:${v.gene}`, target: `drug:${name}`, kind: "targets" });
        }
      }
    }
  }

  // Biomarker → drug (indicated_for)
  nodes.forEach((n) => {
    if (n.type !== "biomarker") return;
    const key = n.label.replace("-H", "").replace("d", "").toUpperCase();
    const mapped = BIOMARKER_DRUG[n.label === "MSI-H" ? "MSI" : n.label === "dMMR" ? "MMR" : key] ?? [];
    for (const drug of mapped) {
      for (const name of drugSet) {
        if (name.toLowerCase().includes(drug.toLowerCase())) {
          link({ source: n.id, target: `drug:${name}`, kind: "indicated_for" });
        }
      }
    }
  });

  // Drug ↔ drug interactions
  for (const it of report.pharmacy.interactions) {
    const a = `drug:${cleanDrug(it.drugA)}`;
    const b = `drug:${cleanDrug(it.drugB)}`;
    link({ source: a, target: b, kind: "interacts_with", severity: it.severity });
  }

  // Trials (evaluates the disease)
  for (const tr of report.trials.slice(0, 4)) {
    const tid = `trial:${tr.nctId}`;
    add({ id: tid, label: tr.nctId, type: "trial" });
    link({ source: tid, target: dId, kind: "evaluates" });
  }

  // Connect any orphan drug to the disease via indicated_for so nothing floats.
  nodes.forEach((n) => {
    if (n.type !== "drug") return;
    const connected = links.some((l) => l.source === n.id || l.target === n.id);
    if (!connected) link({ source: n.id, target: dId, kind: "indicated_for" });
  });

  return { nodes: [...nodes.values()], links };
}
