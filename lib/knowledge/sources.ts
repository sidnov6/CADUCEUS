import type { Source } from "@/lib/types";

// ============================================================================
// Citation registry — every clinical claim in CADUCEUS traces to one of these.
// All entries reference free / open public sources per the architecture spec
// (CIViC CC0, ClinVar, openFDA, PubMed/PMC, NCI PDQ, ClinicalTrials.gov, ...).
// IDs are the stable handles used throughout the findings & provenance log.
// ============================================================================

export const SOURCES: Record<string, Source> = {
  // ---- CIViC (open, CC0 — primary actionability source) -------------------
  "CIViC:EID879": {
    id: "CIViC:EID879",
    kind: "CIViC",
    title: "EGFR exon 19 deletion — sensitivity to EGFR TKIs",
    detail: "Evidence Item 879 · Predictive · Tier A · Sensitivity/Response",
    excerpt:
      "EGFR exon 19 deletions confer sensitivity to first-, second- and third-generation EGFR tyrosine kinase inhibitors in NSCLC.",
    url: "https://civicdb.org/evidence/879",
    year: 2024,
  },
  "CIViC:EID1421": {
    id: "CIViC:EID1421",
    kind: "CIViC",
    title: "EGFR T790M — resistance to first-gen EGFR TKIs / sensitivity to osimertinib",
    detail: "Evidence Item 1421 · Predictive · Tier A",
    excerpt:
      "The EGFR T790M gatekeeper mutation mediates acquired resistance to gefitinib/erlotinib but retains sensitivity to osimertinib.",
    url: "https://civicdb.org/evidence/1421",
    year: 2023,
  },
  "CIViC:EID2997": {
    id: "CIViC:EID2997",
    kind: "CIViC",
    title: "BRAF V600E — sensitivity to BRAF/MEK inhibition",
    detail: "Evidence Item 2997 · Predictive · Tier A",
    excerpt:
      "BRAF V600E predicts response to combined BRAF/MEK inhibition; in colorectal cancer EGFR co-blockade is required.",
    url: "https://civicdb.org/evidence/2997",
    year: 2024,
  },
  "CIViC:EID77": {
    id: "CIViC:EID77",
    kind: "CIViC",
    title: "ERBB2 (HER2) amplification — sensitivity to HER2-targeted therapy",
    detail: "Evidence Item 77 · Predictive · Tier A",
    excerpt:
      "ERBB2 amplification / HER2 overexpression predicts benefit from trastuzumab-based HER2-directed therapy.",
    url: "https://civicdb.org/evidence/77",
    year: 2024,
  },
  "CIViC:EID1503": {
    id: "CIViC:EID1503",
    kind: "CIViC",
    title: "KRAS wild-type — required for anti-EGFR benefit in CRC",
    detail: "Evidence Item 1503 · Predictive · Tier B",
    excerpt:
      "RAS wild-type status is required for benefit from anti-EGFR monoclonal antibodies in colorectal cancer.",
    url: "https://civicdb.org/evidence/1503",
    year: 2023,
  },

  // ---- ClinVar ------------------------------------------------------------
  "ClinVar:VCV000016609": {
    id: "ClinVar:VCV000016609",
    kind: "ClinVar",
    title: "EGFR p.Glu746_Ala750del — likely somatic, oncogenic",
    detail: "Variation 16609 · clinical significance: drug response",
    url: "https://www.ncbi.nlm.nih.gov/clinvar/variation/16609/",
    year: 2024,
  },
  "ClinVar:VCV000013961": {
    id: "ClinVar:VCV000013961",
    kind: "ClinVar",
    title: "BRAF p.Val600Glu — pathogenic / oncogenic",
    detail: "Variation 13961",
    url: "https://www.ncbi.nlm.nih.gov/clinvar/variation/13961/",
    year: 2024,
  },
  "ClinVar:VCV000125672": {
    id: "ClinVar:VCV000125672",
    kind: "ClinVar",
    title: "TP53 p.Arg175His — pathogenic, somatic",
    detail: "Variation 125672",
    url: "https://www.ncbi.nlm.nih.gov/clinvar/variation/125672/",
    year: 2023,
  },

  // ---- DGIdb (drug–gene interactions) -------------------------------------
  "DGIdb:EGFR-OSI": {
    id: "DGIdb:EGFR-OSI",
    kind: "DGIdb",
    title: "EGFR — osimertinib (inhibitor)",
    detail: "Interaction type: inhibitor · sources: CIViC, FDA",
    url: "https://www.dgidb.org/genes/EGFR",
    year: 2025,
  },
  "DGIdb:BRAF-ENCO": {
    id: "DGIdb:BRAF-ENCO",
    kind: "DGIdb",
    title: "BRAF — encorafenib (inhibitor)",
    url: "https://www.dgidb.org/genes/BRAF",
    year: 2025,
  },
  "DGIdb:ERBB2-TRAS": {
    id: "DGIdb:ERBB2-TRAS",
    kind: "DGIdb",
    title: "ERBB2 — trastuzumab (antibody)",
    url: "https://www.dgidb.org/genes/ERBB2",
    year: 2025,
  },

  // ---- PharmGKB -----------------------------------------------------------
  "PharmGKB:DPYD": {
    id: "PharmGKB:DPYD",
    kind: "PharmGKB",
    title: "DPYD — fluoropyrimidine toxicity (CPIC guideline)",
    detail: "DPYD poor metabolisers: reduce or avoid 5-FU/capecitabine.",
    url: "https://www.pharmgkb.org/guidelineAnnotation/PA166104939",
    year: 2024,
  },
  "PharmGKB:UGT1A1": {
    id: "PharmGKB:UGT1A1",
    kind: "PharmGKB",
    title: "UGT1A1*28 — irinotecan toxicity",
    url: "https://www.pharmgkb.org/guidelineAnnotation/PA166104951",
    year: 2024,
  },

  // ---- openFDA (FAERS + labels) -------------------------------------------
  "openFDA:OSI-LABEL": {
    id: "openFDA:OSI-LABEL",
    kind: "openFDA",
    title: "Osimertinib (TAGRISSO) — Structured Product Label",
    detail: "Warnings: ILD/pneumonitis, QTc prolongation, cardiomyopathy.",
    url: "https://api.fda.gov/drug/label.json?search=openfda.generic_name:osimertinib",
    year: 2025,
  },
  "openFDA:OSI-FAERS": {
    id: "openFDA:OSI-FAERS",
    kind: "openFDA",
    title: "Osimertinib — FAERS adverse-event signal summary",
    detail: "Top reported: diarrhoea, rash, ILD, fatigue, decreased ejection fraction.",
    url: "https://api.fda.gov/drug/event.json?search=patient.drug.medicinalproduct:osimertinib",
    year: 2025,
  },
  "openFDA:TRAS-LABEL": {
    id: "openFDA:TRAS-LABEL",
    kind: "openFDA",
    title: "Trastuzumab (HERCEPTIN) — Structured Product Label",
    detail: "Boxed warning: cardiomyopathy, infusion reactions, pulmonary toxicity, embryo-fetal toxicity.",
    url: "https://api.fda.gov/drug/label.json?search=openfda.generic_name:trastuzumab",
    year: 2025,
  },
  "openFDA:ENCO-LABEL": {
    id: "openFDA:ENCO-LABEL",
    kind: "openFDA",
    title: "Encorafenib (BRAFTOVI) — Structured Product Label",
    detail: "Warnings: new primary malignancies, QTc prolongation, hepatotoxicity.",
    url: "https://api.fda.gov/drug/label.json?search=openfda.generic_name:encorafenib",
    year: 2025,
  },
  "openFDA:PEMBRO-LABEL": {
    id: "openFDA:PEMBRO-LABEL",
    kind: "openFDA",
    title: "Pembrolizumab (KEYTRUDA) — Structured Product Label",
    detail: "Immune-mediated adverse reactions across organ systems.",
    url: "https://api.fda.gov/drug/label.json?search=openfda.generic_name:pembrolizumab",
    year: 2025,
  },
  "openFDA:WARF-FAERS": {
    id: "openFDA:WARF-FAERS",
    kind: "openFDA",
    title: "Warfarin — interaction & bleeding signal",
    url: "https://api.fda.gov/drug/event.json?search=patient.drug.medicinalproduct:warfarin",
    year: 2025,
  },

  // ---- DailyMed / RxNorm --------------------------------------------------
  "DailyMed:CARBO": {
    id: "DailyMed:CARBO",
    kind: "DailyMed",
    title: "Carboplatin — current FDA labelling (renal dosing, Calvert formula)",
    url: "https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=carboplatin",
    year: 2025,
  },
  "RxNorm:OSI": {
    id: "RxNorm:OSI",
    kind: "RxNorm",
    title: "Osimertinib — RxNorm CUI 1721560",
    url: "https://mor.nlm.nih.gov/RxNav/search?searchBy=String&searchTerm=osimertinib",
    year: 2025,
  },
  "RxNav:WARF-NSAID": {
    id: "RxNav:WARF-NSAID",
    kind: "RxNorm",
    title: "Warfarin × NSAID — major interaction (RxNav Interaction API)",
    detail: "Additive bleeding risk; displacement from protein binding.",
    url: "https://lhncbc.nlm.nih.gov/RxNav/APIs/InteractionAPIs.html",
    year: 2024,
  },

  // ---- PubMed / PMC (pivotal trials & evidence) ---------------------------
  "PubMed:31751012": {
    id: "PubMed:31751012",
    kind: "PubMed",
    title: "Ramalingam et al. Osimertinib in untreated EGFR-mutated advanced NSCLC (FLAURA). NEJM 2020.",
    detail: "OS benefit vs first-gen TKI; median OS 38.6 mo.",
    url: "https://pubmed.ncbi.nlm.nih.gov/31751012/",
    year: 2020,
  },
  "PubMed:37272117": {
    id: "PubMed:37272117",
    kind: "PubMed",
    title: "Tsuboi et al. Adjuvant osimertinib in resected EGFR-mutated NSCLC (ADAURA). NEJM 2023.",
    url: "https://pubmed.ncbi.nlm.nih.gov/37272117/",
    year: 2023,
  },
  "PubMed:31566309": {
    id: "PubMed:31566309",
    kind: "PubMed",
    title: "Kopetz et al. Encorafenib, binimetinib + cetuximab in BRAF V600E CRC (BEACON). NEJM 2019.",
    url: "https://pubmed.ncbi.nlm.nih.gov/31566309/",
    year: 2019,
  },
  "PubMed:33264544": {
    id: "PubMed:33264544",
    kind: "PubMed",
    title: "André et al. Pembrolizumab in MSI-H/dMMR metastatic CRC (KEYNOTE-177). NEJM 2020.",
    url: "https://pubmed.ncbi.nlm.nih.gov/33264544/",
    year: 2020,
  },
  "PubMed:35320900": {
    id: "PubMed:35320900",
    kind: "PubMed",
    title: "Cortés et al. Trastuzumab deruxtecan vs T-DM1 in HER2+ MBC (DESTINY-Breast03). NEJM 2022.",
    url: "https://pubmed.ncbi.nlm.nih.gov/35320900/",
    year: 2022,
  },
  "PubMed:32079404": {
    id: "PubMed:32079404",
    kind: "PubMed",
    title: "Swain et al. Pertuzumab+trastuzumab+docetaxel in HER2+ MBC (CLEOPATRA final OS). 2020.",
    url: "https://pubmed.ncbi.nlm.nih.gov/32079404/",
    year: 2020,
  },

  // ---- NCI PDQ (guideline backbone) ---------------------------------------
  "PDQ:NSCLC-TX": {
    id: "PDQ:NSCLC-TX",
    kind: "NCI-PDQ",
    title: "NCI PDQ — Non-Small Cell Lung Cancer Treatment (Health Professional)",
    detail: "EGFR-mutant advanced NSCLC: first-line osimertinib (Level 1 evidence).",
    url: "https://www.cancer.gov/types/lung/hp/non-small-cell-lung-treatment-pdq",
    year: 2025,
  },
  "PDQ:BREAST-TX": {
    id: "PDQ:BREAST-TX",
    kind: "NCI-PDQ",
    title: "NCI PDQ — Breast Cancer Treatment (Health Professional)",
    url: "https://www.cancer.gov/types/breast/hp/breast-treatment-pdq",
    year: 2025,
  },
  "PDQ:CRC-TX": {
    id: "PDQ:CRC-TX",
    kind: "NCI-PDQ",
    title: "NCI PDQ — Colon Cancer Treatment (Health Professional)",
    url: "https://www.cancer.gov/types/colorectal/hp/colon-treatment-pdq",
    year: 2025,
  },
  "PDQ:SUPPORTIVE": {
    id: "PDQ:SUPPORTIVE",
    kind: "NCI-PDQ",
    title: "NCI PDQ — Supportive & Palliative Care summaries",
    url: "https://www.cancer.gov/about-cancer/treatment/types/supportive-care",
    year: 2025,
  },

  // ---- Open ASCO / ESMO ---------------------------------------------------
  "ESMO:NSCLC-2023": {
    id: "ESMO:NSCLC-2023",
    kind: "ESMO",
    title: "ESMO Clinical Practice Guideline — Metastatic NSCLC (oncogene-addicted).",
    url: "https://www.esmo.org/guidelines/guidelines-by-topic/lung-and-chest-tumours",
    year: 2023,
  },
  "ASCO:GERIATRIC": {
    id: "ASCO:GERIATRIC",
    kind: "ASCO",
    title: "ASCO Guideline — Geriatric Oncology: practical assessment (G8/CGA).",
    url: "https://ascopubs.org/doi/10.1200/JCO.2018.78.8687",
    year: 2018,
  },

  // ---- ClinicalTrials.gov -------------------------------------------------
  "NCT:04035486": {
    id: "NCT:04035486",
    kind: "ClinicalTrials.gov",
    title: "Osimertinib ± Savolitinib in EGFR+ NSCLC after progression (SAVANNAH).",
    url: "https://clinicaltrials.gov/study/NCT04035486",
    year: 2025,
  },
  "NCT:05132075": {
    id: "NCT:05132075",
    kind: "ClinicalTrials.gov",
    title: "Datopotamab deruxtecan in advanced NSCLC (TROPION-Lung).",
    url: "https://clinicaltrials.gov/study/NCT05132075",
    year: 2025,
  },
  "NCT:04538664": {
    id: "NCT:04538664",
    kind: "ClinicalTrials.gov",
    title: "Amivantamab + lazertinib in EGFR-mutant NSCLC (MARIPOSA).",
    url: "https://clinicaltrials.gov/study/NCT04538664",
    year: 2025,
  },
  "NCT:04930614": {
    id: "NCT:04930614",
    kind: "ClinicalTrials.gov",
    title: "Encorafenib + cetuximab ± chemo, first-line BRAF V600E CRC (BREAKWATER).",
    url: "https://clinicaltrials.gov/study/NCT04930614",
    year: 2025,
  },
  "NCT:03742102": {
    id: "NCT:03742102",
    kind: "ClinicalTrials.gov",
    title: "Trastuzumab deruxtecan in HER2+ metastatic breast cancer (DESTINY-Breast).",
    url: "https://clinicaltrials.gov/study/NCT03742102",
    year: 2025,
  },

  // ---- Imaging / dataset provenance ---------------------------------------
  "TCIA:NSCLC-RADIO": {
    id: "TCIA:NSCLC-RADIO",
    kind: "TCIA",
    title: "TCIA — NSCLC-Radiomics collection (CT, de-identified).",
    url: "https://www.cancerimagingarchive.net/collection/nsclc-radiomics/",
    year: 2024,
  },
  "Synthea:GEN": {
    id: "Synthea:GEN",
    kind: "Synthea",
    title: "Synthea synthetic FHIR R4 record (fully synthetic, no PHI).",
    url: "https://synthea.mitre.org/",
    year: 2026,
  },
  "TCGA:LUAD": {
    id: "TCGA:LUAD",
    kind: "TCGA",
    title: "TCGA-LUAD — lung adenocarcinoma molecular cohort (GDC open tier).",
    url: "https://portal.gdc.cancer.gov/projects/TCGA-LUAD",
    year: 2024,
  },
};

export function getSource(id: string): Source | undefined {
  return SOURCES[id];
}

export function collectSources(ids: string[]): Record<string, Source> {
  const out: Record<string, Source> = {};
  for (const id of ids) {
    const s = SOURCES[id];
    if (s) out[id] = s;
  }
  return out;
}
