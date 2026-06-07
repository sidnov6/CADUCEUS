import type {
  DiseaseState,
  TreatmentOption,
  TrialMatch,
  PharmacyReview,
  SupportiveRec,
  EvidenceItem,
  DissentPoint,
  Contradiction,
  FindingSeverity,
} from "@/lib/types";

// ============================================================================
// Clinical playbooks — the per-case "ground truth" the specialist agents
// surface. Every entry carries source IDs so the Citation Validator can
// ground it. The orchestrator's runners read slices of this; the report
// assembler folds it into the final Tumor Board Report.
// ============================================================================

export interface FanWorker {
  label: string; // ephemeral worker name shown in the live concurrency view
  headline: string;
  detail: string;
  severity: FindingSeverity;
  sourceIds: string[];
}

export interface AgentFinding {
  headline: string;
  detail: string;
  severity: FindingSeverity;
  sourceIds: string[];
  tags?: string[];
}

export interface Playbook {
  caseId: string;
  /** true when assembled live from public APIs rather than authored */
  live?: boolean;
  caseSummary: string;
  diseaseState: DiseaseState;
  /** case-specific findings keyed by agent id (merged with generic findings) */
  findings: Record<string, AgentFinding[]>;
  variantWorkers: FanWorker[];
  trialWorkers: FanWorker[];
  abstractWorkers: FanWorker[];
  treatmentOptions: TreatmentOption[];
  trials: TrialMatch[];
  pharmacy: PharmacyReview;
  supportive: SupportiveRec[];
  evidence: EvidenceItem[];
  dissent: DissentPoint[];
  contradictions: Contradiction[];
  guidelineConcordance: number;
}

// ---------------------------------------------------------------------------
// CADX-001 — NSCLC, EGFR exon 19 del, stage IV with solitary brain met
// ---------------------------------------------------------------------------
const NSCLC: Playbook = {
  caseId: "CADX-001",
  caseSummary:
    "64-year-old never-smoker with EGFR exon 19-deleted (p.Glu746_Ala750del) lung adenocarcinoma, AJCC stage IVB (T2a N2 M1c) by virtue of a solitary left frontal brain metastasis. TP53 co-mutation present; PD-L1 low (5%), TMB low, MSS. Oligometastatic CNS disease in an oncogene-addicted tumour — a textbook indication for a CNS-penetrant third-generation EGFR TKI with local therapy to the brain lesion considered.",
  diseaseState: {
    primary: "Right upper lobe lung adenocarcinoma",
    histology: "Invasive adenocarcinoma, acinar predominant, grade 2",
    stage: "Stage IVB (cT2a cN2 cM1c)",
    stageSystem: "AJCC 8th edition",
    molecularProfile: "EGFR exon 19 deletion (driver) · TP53 R175H (co-mutation)",
    biomarkerSummary: "PD-L1 TPS 5% · TMB 4.2 mut/Mb (low) · MSS · ALK/ROS1 negative",
    performanceStatus: "ECOG 1",
  },
  findings: {
    "histopath-parser": [
      {
        headline: "Invasive adenocarcinoma, acinar-predominant, grade 2",
        detail:
          "TTF-1 and Napsin A positive, p40 negative — confirms pulmonary adenocarcinoma origin. No squamous component.",
        severity: "info",
        sourceIds: ["Synthea:GEN"],
        tags: ["pathology"],
      },
    ],
    "ihc-biomarker": [
      {
        headline: "PD-L1 TPS 5% (low) · ALK / ROS1 negative",
        detail:
          "Low PD-L1 expression; single-agent immunotherapy not favoured. ALK and ROS1 immunostains negative, consistent with an EGFR-driven tumour.",
        severity: "notable",
        sourceIds: ["Synthea:GEN"],
        tags: ["biomarker"],
      },
    ],
    "ct-agent": [
      {
        headline: "3.2 cm spiculated RUL mass + 4R / station 7 adenopathy",
        detail:
          "Primary RUL mass abutting the major fissure with right paratracheal (1.6 cm) and subcarinal (1.4 cm) nodes — cN2 disease.",
        severity: "notable",
        sourceIds: ["TCIA:NSCLC-RADIO"],
        tags: ["radiology"],
      },
    ],
    "mri-agent": [
      {
        headline: "Solitary 0.9 cm left frontal enhancing metastasis",
        detail:
          "Single supratentorial lesion with minimal vasogenic oedema; no leptomeningeal disease — amenable to stereotactic radiosurgery.",
        severity: "critical",
        sourceIds: ["TCIA:NSCLC-RADIO"],
        tags: ["radiology", "CNS"],
      },
    ],
    "pet-agent": [
      {
        headline: "FDG-avid primary (SUVmax 11.4) + mediastinal nodes; no infradiaphragmatic disease",
        detail: "Metabolic staging confirms thoracic-confined extracranial disease.",
        severity: "info",
        sourceIds: ["TCIA:NSCLC-RADIO"],
        tags: ["radiology"],
      },
    ],
    "staging-agent": [
      {
        headline: "AJCC 8th ed.: cT2a cN2 cM1c → Stage IVB",
        detail:
          "Primary 3.2 cm (T2a), ipsilateral mediastinal nodes (N2), single extrathoracic (CNS) metastasis = M1c → Stage IVB. Note: a competing read treats a solitary brain met as oligometastatic M1b — surfaced to Dissent.",
        severity: "critical",
        sourceIds: ["PDQ:NSCLC-TX"],
        tags: ["staging"],
      },
    ],
    "resistance-mutation": [
      {
        headline: "No baseline T790M / C797S resistance alterations",
        detail:
          "No acquired EGFR resistance mutations at baseline — supports a first-line third-generation TKI rather than reserving it.",
        severity: "info",
        sourceIds: ["CIViC:EID1421"],
        tags: ["molecular"],
      },
    ],
    "tmb-msi-hrd": [
      {
        headline: "TMB 4.2 mut/Mb (low) · MSI stable",
        detail: "Low TMB and microsatellite stability argue against immune-checkpoint monotherapy.",
        severity: "info",
        sourceIds: ["TCGA:LUAD"],
        tags: ["molecular"],
      },
    ],
    "organ-function": [
      {
        headline: "eGFR 52 mL/min — CKD stage 3a",
        detail:
          "Mild renal impairment. Osimertinib requires no renal dose adjustment, but platinum-doublet (if used) would. Flag carried to dosing agent.",
        severity: "warning",
        sourceIds: ["Synthea:GEN"],
        tags: ["labs"],
      },
    ],
    "pharmacogenomics": [
      {
        headline: "No actionable PGx alleles on panel",
        detail: "DPYD / UGT1A1 not relevant to EGFR-TKI therapy; no dosing impact.",
        severity: "info",
        sourceIds: ["PharmGKB:DPYD"],
        tags: ["molecular"],
      },
    ],
    "medonc": [
      {
        headline: "First-line osimertinib recommended (CNS-penetrant 3rd-gen EGFR TKI)",
        detail:
          "EGFR exon 19 deletion + CNS disease → osimertinib is preferred for superior CNS activity and OS benefit (FLAURA). Chemotherapy reserved.",
        severity: "critical",
        sourceIds: ["PubMed:31751012", "PDQ:NSCLC-TX", "CIViC:EID879"],
        tags: ["therapy"],
      },
    ],
    "radonc": [
      {
        headline: "Stereotactic radiosurgery to the solitary brain met",
        detail:
          "Single small lesion — SRS offers durable local control with minimal neurocognitive cost, complementing systemic osimertinib.",
        severity: "notable",
        sourceIds: ["PDQ:NSCLC-TX"],
        tags: ["therapy", "CNS"],
      },
    ],
  },
  variantWorkers: [
    {
      label: "EGFR p.Glu746_Ala750del",
      headline: "EGFR exon 19 del — Tier I actionable, sensitises to EGFR TKIs",
      detail:
        "CIViC EID879 (Tier A, predictive): exon 19 deletions confer sensitivity to first-/second-/third-generation EGFR TKIs. ClinVar: drug response. DGIdb links EGFR → osimertinib.",
      severity: "critical",
      sourceIds: ["CIViC:EID879", "ClinVar:VCV000016609", "DGIdb:EGFR-OSI"],
    },
    {
      label: "TP53 p.Arg175His",
      headline: "TP53 R175H — pathogenic co-mutation, prognostic not directly actionable",
      detail:
        "ClinVar pathogenic. TP53 co-mutation in EGFR+ NSCLC associates with shorter PFS on TKI — relevant to surveillance intensity, no targeted therapy.",
      severity: "notable",
      sourceIds: ["ClinVar:VCV000125672"],
    },
  ],
  trialWorkers: [
    {
      label: "NCT04538664 · MARIPOSA",
      headline: "Amivantamab + lazertinib (1L EGFR+) — eligible",
      detail: "First-line EGFR exon 19 del/L858R; ECOG 0–1; treated/stable CNS allowed.",
      severity: "notable",
      sourceIds: ["NCT:04538664"],
    },
    {
      label: "NCT04035486 · SAVANNAH",
      headline: "Osimertinib + savolitinib (post-progression) — hold for later line",
      detail: "Requires prior osimertinib + MET-driven resistance; not first-line eligible now.",
      severity: "info",
      sourceIds: ["NCT:04035486"],
    },
    {
      label: "NCT05132075 · TROPION-Lung",
      headline: "Datopotamab deruxtecan — eligible after TKI progression",
      detail: "ADC option reserved for later line.",
      severity: "info",
      sourceIds: ["NCT:05132075"],
    },
  ],
  abstractWorkers: [
    { label: "FLAURA (NEJM 2020)", headline: "Osimertinib OS 38.6 mo vs first-gen TKI", detail: "Phase III, included CNS subgroup benefit.", severity: "notable", sourceIds: ["PubMed:31751012"] },
    { label: "ADAURA (NEJM 2023)", headline: "Adjuvant osimertinib DFS benefit", detail: "Not directly applicable (metastatic), retained for context.", severity: "info", sourceIds: ["PubMed:37272117"] },
    { label: "ESMO oncogene-addicted NSCLC", headline: "Guideline endorses 1L osimertinib", detail: "Class I recommendation for EGFR exon19del/L858R.", severity: "info", sourceIds: ["ESMO:NSCLC-2023"] },
  ],
  treatmentOptions: [
    {
      rank: 1,
      title: "Osimertinib (first-line, CNS-active)",
      intent: "palliative",
      regimen: "Osimertinib 80 mg PO once daily, continuous until progression or unacceptable toxicity.",
      rationale:
        "EGFR exon 19 deletion is a sensitising driver; osimertinib has the strongest OS data (FLAURA) and best CNS penetration — directly relevant given the brain metastasis. No baseline T790M argues for using it first-line.",
      evidence: { grade: "A", pdqLevel: "1", rationale: "Phase III RCT (FLAURA) with OS benefit; NCI PDQ Level 1.", sourceIds: ["PubMed:31751012", "PDQ:NSCLC-TX"] },
      lineOfTherapy: "First line",
      targets: "EGFR exon 19 deletion",
      sourceIds: ["CIViC:EID879", "PubMed:31751012", "PDQ:NSCLC-TX"],
    },
    {
      rank: 2,
      title: "Stereotactic radiosurgery to solitary brain metastasis",
      intent: "palliative",
      regimen: "Single-fraction SRS (e.g. 20–24 Gy) to the 0.9 cm left frontal lesion, concurrent with systemic osimertinib.",
      rationale:
        "Oligometastatic CNS disease benefits from local consolidation; SRS spares neurocognition versus whole-brain RT and addresses the lesion most likely to cause morbidity.",
      evidence: { grade: "B", pdqLevel: "2", rationale: "Consensus + cohort evidence for SRS in limited brain metastases.", sourceIds: ["PDQ:NSCLC-TX"] },
      lineOfTherapy: "Concurrent local therapy",
      targets: "CNS oligometastasis",
      sourceIds: ["PDQ:NSCLC-TX"],
    },
    {
      rank: 3,
      title: "Amivantamab + lazertinib (alternative / trial)",
      intent: "palliative",
      regimen: "Per MARIPOSA protocol — amivantamab IV + lazertinib PO.",
      rationale:
        "Improved PFS vs osimertinib in MARIPOSA at the cost of higher toxicity (infusion reactions, rash, VTE) — reasonable in a clinical-trial or high-risk context.",
      evidence: { grade: "B", pdqLevel: "2", rationale: "Phase III PFS benefit, OS immature.", sourceIds: ["NCT:04538664"] },
      lineOfTherapy: "First line (alternative)",
      targets: "EGFR exon 19 deletion",
      sourceIds: ["NCT:04538664"],
    },
  ],
  trials: [
    {
      nctId: "NCT04538664",
      title: "Amivantamab + Lazertinib vs Osimertinib in EGFR-mutant NSCLC (MARIPOSA)",
      phase: "Phase III",
      matchScore: 92,
      status: "Recruiting",
      rationale: "First-line EGFR exon 19 del with treated/stable CNS disease — strong fit.",
      eligibility: [
        { criterion: "EGFR exon 19 del or L858R", met: true },
        { criterion: "No prior systemic therapy for advanced disease", met: true },
        { criterion: "ECOG 0–1", met: true, note: "ECOG 1" },
        { criterion: "CNS metastases treated/stable", met: true, note: "pending SRS to solitary lesion" },
      ],
      location: "Regional academic center",
      distanceMiles: 12,
      sourceIds: ["NCT:04538664"],
    },
    {
      nctId: "NCT05132075",
      title: "Datopotamab Deruxtecan in Advanced NSCLC (TROPION-Lung)",
      phase: "Phase III",
      matchScore: 58,
      status: "Recruiting",
      rationale: "ADC option — eligibility opens after progression on EGFR TKI; reserve for later line.",
      eligibility: [
        { criterion: "Advanced NSCLC", met: true },
        { criterion: "Progression on prior targeted therapy", met: false, note: "treatment-naïve for advanced disease" },
      ],
      location: "Regional academic center",
      distanceMiles: 12,
      sourceIds: ["NCT:05132075"],
    },
    {
      nctId: "NCT04035486",
      title: "Osimertinib ± Savolitinib post-progression (SAVANNAH)",
      phase: "Phase II",
      matchScore: 41,
      status: "Recruiting",
      rationale: "Requires MET-driven resistance after osimertinib — not currently eligible.",
      eligibility: [
        { criterion: "Prior osimertinib", met: false },
        { criterion: "MET amplification/overexpression", met: false },
      ],
      location: "Distant site",
      distanceMiles: 180,
      sourceIds: ["NCT:04035486"],
    },
  ],
  pharmacy: {
    interactions: [
      {
        severity: "major",
        drugA: "Osimertinib",
        drugB: "Citalopram",
        mechanism: "Additive QTc prolongation (both prolong the QT interval).",
        management:
          "Baseline + periodic ECG and electrolytes; consider switching citalopram to a lower-QT-risk antidepressant (e.g. sertraline) and keep QTc < 470 ms.",
        sourceIds: ["openFDA:OSI-LABEL"],
      },
      {
        severity: "major",
        drugA: "Warfarin",
        drugB: "Ibuprofen (PRN)",
        mechanism: "Additive bleeding risk; NSAID displaces warfarin and impairs platelets/GI mucosa.",
        management: "Discontinue PRN ibuprofen; use acetaminophen for analgesia. Monitor INR.",
        sourceIds: ["RxNav:WARF-NSAID", "openFDA:WARF-FAERS"],
      },
      {
        severity: "minor",
        drugA: "Osimertinib",
        drugB: "Omeprazole",
        mechanism: "Gastric acid suppression — osimertinib absorption is not pH-dependent (unlike some TKIs).",
        management: "No action required; documented to pre-empt the common (erroneous) TKI–PPI flag.",
        sourceIds: ["openFDA:OSI-LABEL"],
      },
    ],
    toxicities: [
      {
        drug: "Osimertinib",
        commonAEs: ["Diarrhoea", "Rash / paronychia", "Dry skin", "Fatigue", "Stomatitis"],
        seriousAEs: ["Interstitial lung disease / pneumonitis", "QTc prolongation", "Cardiomyopathy (↓LVEF)"],
        monitoring: ["Baseline + serial ECG", "Baseline echocardiogram / LVEF", "Symptom-driven chest imaging for ILD"],
        sourceIds: ["openFDA:OSI-LABEL", "openFDA:OSI-FAERS"],
      },
    ],
    doseAdjustments: [
      {
        drug: "Osimertinib",
        organ: "renal",
        basis: "eGFR 52 mL/min (CKD 3a)",
        recommendation: "No renal dose adjustment required for mild–moderate impairment.",
        sourceIds: ["openFDA:OSI-LABEL"],
      },
    ],
    contraindications: [
      "Penicillin allergy noted — no beta-lactam in the proposed regimen; no conflict.",
      "Baseline QTc 448 ms is borderline — combined with citalopram this is the dominant safety consideration.",
    ],
  },
  supportive: [
    { domain: "Palliative", recommendation: "Early palliative-care co-management for symptom control and goals-of-care.", rationale: "Stage IV disease; early integration improves QoL and may extend survival.", sourceIds: ["PDQ:SUPPORTIVE"] },
    { domain: "Nutrition", recommendation: "Dietitian referral for 6 kg unintentional weight loss; screen for cachexia.", rationale: "Pre-treatment weight loss predicts poorer tolerance.", sourceIds: ["PDQ:SUPPORTIVE"] },
    { domain: "Psycho-oncology", recommendation: "Reassess mood; coordinate with the QT-driven antidepressant switch.", rationale: "Active depression on citalopram intersects with a drug-safety change.", sourceIds: ["PDQ:SUPPORTIVE"] },
  ],
  evidence: [
    { citationId: "PubMed:31751012", finding: "First-line osimertinib improves OS (38.6 mo) in EGFR-mutant advanced NSCLC.", grade: "A", pdqLevel: "1", sourceIds: ["PubMed:31751012"] },
    { citationId: "CIViC:EID879", finding: "EGFR exon 19 deletion confers EGFR-TKI sensitivity.", grade: "A", pdqLevel: "1", sourceIds: ["CIViC:EID879"] },
    { citationId: "PDQ:NSCLC-TX", finding: "NCI PDQ endorses targeted therapy for EGFR-mutant advanced NSCLC.", grade: "A", pdqLevel: "1", sourceIds: ["PDQ:NSCLC-TX"] },
    { citationId: "NCT:04538664", finding: "Amivantamab+lazertinib improves PFS vs osimertinib (MARIPOSA).", grade: "B", pdqLevel: "2", sourceIds: ["NCT:04538664"] },
  ],
  dissent: [
    {
      topic: "Staging — M1b vs M1c",
      minorityView: "A solitary brain metastasis could be treated as oligometastatic (M1b) rather than M1c.",
      argument:
        "If genuinely oligometastatic, aggressive local therapy to both primary and brain lesion plus systemic TKI might be pursued with curative intent framing. The staging difference changes trial eligibility language and prognostic counselling.",
      raisedBy: "Dissent / Red-Team Agent",
      sourceIds: ["PDQ:NSCLC-TX"],
    },
    {
      topic: "Osimertinib vs amivantamab+lazertinib first-line",
      minorityView: "MARIPOSA's PFS advantage could justify the combination up front.",
      argument:
        "The PFS gain comes with materially higher toxicity (VTE, rash, infusion reactions) and OS is immature; in a patient on warfarin with borderline QTc, the cleaner single-agent osimertinib is defensible as rank 1, but the minority view is legitimate.",
      raisedBy: "Dissent / Red-Team Agent",
      sourceIds: ["NCT:04538664", "PubMed:31751012"],
    },
  ],
  contradictions: [
    {
      claim: "Single-agent immunotherapy is a reasonable first-line option.",
      conflictsWith: "PD-L1 TPS 5% (low), EGFR-driven tumour — IO monotherapy is not indicated and is less effective in EGFR+ disease.",
      resolution: "Rejected by Contradiction Checker; not carried into recommendations.",
      status: "resolved",
    },
    {
      claim: "Omeprazole will reduce osimertinib absorption and efficacy.",
      conflictsWith: "openFDA label — osimertinib exposure is not significantly affected by gastric pH.",
      resolution: "Flagged as a common misconception; corrected in pharmacy review.",
      status: "resolved",
    },
  ],
  guidelineConcordance: 97,
};

// ---------------------------------------------------------------------------
// CADX-002 — Breast, HER2+/HR+, de novo metastatic (liver + bone)
// ---------------------------------------------------------------------------
const BREAST: Playbook = {
  caseId: "CADX-002",
  caseSummary:
    "58-year-old woman with HER2-positive (IHC 3+, ISH ratio 6.2), ER/PR-positive invasive ductal carcinoma, de novo metastatic to liver and bone. Activating PIK3CA H1047R and TP53 co-mutations present. Preserved LVEF (62%). First-line dual HER2 blockade plus a taxane is the standard backbone, with HER2 ADC reserved for second line.",
  diseaseState: {
    primary: "Left breast invasive ductal carcinoma (NST), grade 3",
    histology: "Invasive ductal carcinoma, Nottingham grade 3, Ki-67 45%",
    stage: "Stage IV (de novo metastatic — hepatic + osseous)",
    stageSystem: "AJCC 8th edition (clinical)",
    molecularProfile: "ERBB2 amplification (driver) · PIK3CA H1047R · TP53 R273C",
    biomarkerSummary: "HER2 amplified (IHC 3+, ISH 6.2) · ER+ (90%) / PR+ (40%) · TMB 6.1",
    performanceStatus: "ECOG 0",
  },
  findings: {
    "histopath-parser": [
      { headline: "Invasive ductal carcinoma, NST, Nottingham grade 3", detail: "GATA3-positive liver core confirms breast origin of the metastasis.", severity: "info", sourceIds: ["Synthea:GEN"], tags: ["pathology"] },
    ],
    "ihc-biomarker": [
      { headline: "HER2 IHC 3+ / ISH ratio 6.2 · ER 90% / PR 40%", detail: "Co-positive HER2 and hormone receptors — triple-targetable biology; HER2 blockade takes precedence in the visceral-metastatic setting.", severity: "critical", sourceIds: ["CIViC:EID77"], tags: ["biomarker"] },
    ],
    "fusion-cnv": [
      { headline: "ERBB2 high-level amplification confirmed", detail: "Copy-number analysis concordant with IHC/ISH — validates HER2-directed therapy.", severity: "critical", sourceIds: ["CIViC:EID77", "DGIdb:ERBB2-TRAS"], tags: ["molecular"] },
    ],
    "ct-agent": [
      { headline: "Hepatic metastases (largest 4.1 cm) + sclerotic bone lesions", detail: "Bilobar liver involvement and osseous disease in T8/T11/right ilium — visceral crisis not present.", severity: "notable", sourceIds: ["Synthea:GEN"], tags: ["radiology"] },
    ],
    "organ-function": [
      { headline: "ALT/AST 2× ULN — metastatic hepatic involvement", detail: "Transaminitis from liver metastases; bilirubin normal. Monitor with HER2 therapy; no contraindication.", severity: "warning", sourceIds: ["Synthea:GEN"], tags: ["labs"] },
    ],
    "medonc": [
      { headline: "First-line docetaxel + trastuzumab + pertuzumab (THP)", detail: "CLEOPATRA-backbone dual HER2 blockade + taxane is standard first-line for HER2+ MBC; switch to endocrine + HER2 maintenance after induction.", severity: "critical", sourceIds: ["PubMed:32079404", "PDQ:BREAST-TX", "CIViC:EID77"], tags: ["therapy"] },
    ],
    "lab-interpretation": [
      { headline: "Elevated ALP 156 — osseous metastatic activity", detail: "Consistent with bone metastases; add bone-modifying agent.", severity: "notable", sourceIds: ["Synthea:GEN"], tags: ["labs"] },
    ],
  },
  variantWorkers: [
    { label: "ERBB2 amplification", headline: "ERBB2 amp — Tier I, HER2-directed therapy", detail: "CIViC EID77 (Tier A): predicts trastuzumab benefit. DGIdb ERBB2→trastuzumab.", severity: "critical", sourceIds: ["CIViC:EID77", "DGIdb:ERBB2-TRAS"] },
    { label: "PIK3CA p.His1047Arg", headline: "PIK3CA H1047R — activating; future PI3K/AKT target", detail: "Actionable on later lines (alpelisib in HR+/HER2− context, or AKT inhibitors); not first-line here given HER2 dominance.", severity: "notable", sourceIds: ["ClinVar:VCV000125672"] },
    { label: "TP53 p.Arg273Cys", headline: "TP53 R273C — pathogenic co-mutation", detail: "Prognostic; not directly actionable.", severity: "info", sourceIds: ["ClinVar:VCV000125672"] },
  ],
  trialWorkers: [
    { label: "NCT03742102 · DESTINY-Breast", headline: "Trastuzumab deruxtecan — eligible (2L)", detail: "HER2+ MBC after taxane+HER2 therapy; reserve for progression.", severity: "notable", sourceIds: ["NCT:03742102"] },
  ],
  abstractWorkers: [
    { label: "CLEOPATRA (final OS, 2020)", headline: "Pertuzumab adds OS to trastuzumab+docetaxel", detail: "Median OS 57.1 mo — defines first line.", severity: "notable", sourceIds: ["PubMed:32079404"] },
    { label: "DESTINY-Breast03 (NEJM 2022)", headline: "T-DXd superior to T-DM1 in 2L", detail: "Establishes second-line standard.", severity: "notable", sourceIds: ["PubMed:35320900"] },
  ],
  treatmentOptions: [
    {
      rank: 1,
      title: "Docetaxel + Trastuzumab + Pertuzumab (THP)",
      intent: "palliative",
      regimen: "Docetaxel 75 mg/m² q3w (×6) + trastuzumab (8→6 mg/kg) + pertuzumab (840→420 mg) q3w; continue HER2 blockade as maintenance, add endocrine therapy.",
      rationale: "Standard first-line for HER2+ metastatic breast cancer; dual HER2 blockade plus taxane has the strongest OS evidence (CLEOPATRA). ER positivity supports endocrine maintenance.",
      evidence: { grade: "A", pdqLevel: "1", rationale: "Phase III OS benefit (CLEOPATRA).", sourceIds: ["PubMed:32079404", "PDQ:BREAST-TX"] },
      lineOfTherapy: "First line",
      targets: "HER2 (ERBB2 amplification)",
      sourceIds: ["CIViC:EID77", "PubMed:32079404", "PDQ:BREAST-TX"],
    },
    {
      rank: 2,
      title: "Trastuzumab deruxtecan (T-DXd) — second line",
      intent: "palliative",
      regimen: "T-DXd 5.4 mg/kg IV q3w on progression after THP.",
      rationale: "DESTINY-Breast03 establishes T-DXd as the preferred second line with large PFS benefit over T-DM1. Monitor for interstitial lung disease.",
      evidence: { grade: "A", pdqLevel: "1", rationale: "Phase III superiority (DESTINY-Breast03).", sourceIds: ["PubMed:35320900"] },
      lineOfTherapy: "Second line",
      targets: "HER2 (ADC)",
      sourceIds: ["PubMed:35320900", "NCT:03742102"],
    },
    {
      rank: 3,
      title: "Bone-modifying agent + endocrine maintenance",
      intent: "maintenance",
      regimen: "Denosumab (or zoledronic acid) + aromatase inhibitor once chemo-induction complete.",
      rationale: "Osseous disease warrants a bone-modifying agent (SRE reduction); ER positivity supports endocrine maintenance alongside HER2 therapy.",
      evidence: { grade: "B", pdqLevel: "2", rationale: "Guideline-endorsed supportive standard.", sourceIds: ["PDQ:BREAST-TX"] },
      lineOfTherapy: "Adjunct / maintenance",
      sourceIds: ["PDQ:BREAST-TX"],
    },
  ],
  trials: [
    {
      nctId: "NCT03742102",
      title: "Trastuzumab Deruxtecan in HER2+ Metastatic Breast Cancer (DESTINY-Breast)",
      phase: "Phase III",
      matchScore: 74,
      status: "Recruiting",
      rationale: "Strong fit at progression after first-line taxane + HER2 therapy.",
      eligibility: [
        { criterion: "HER2+ metastatic breast cancer", met: true },
        { criterion: "Prior taxane + trastuzumab", met: false, note: "first-line not yet given" },
        { criterion: "No symptomatic ILD", met: true },
        { criterion: "LVEF ≥ 50%", met: true, note: "62%" },
      ],
      location: "Regional academic center",
      distanceMiles: 22,
      sourceIds: ["NCT:03742102"],
    },
  ],
  pharmacy: {
    interactions: [
      { severity: "moderate", drugA: "Trastuzumab", drugB: "Anthracyclines (if later used)", mechanism: "Additive cardiotoxicity.", management: "Avoid concurrent anthracycline; serial LVEF monitoring q3 months.", sourceIds: ["openFDA:TRAS-LABEL"] },
      { severity: "minor", drugA: "Docetaxel", drugB: "Lisinopril", mechanism: "No clinically significant interaction.", management: "Routine BP monitoring; continue.", sourceIds: ["openFDA:TRAS-LABEL"] },
    ],
    toxicities: [
      { drug: "Trastuzumab / Pertuzumab", commonAEs: ["Diarrhoea", "Rash", "Infusion reactions", "Fatigue"], seriousAEs: ["Cardiomyopathy (↓LVEF)", "Infusion/pulmonary reactions", "Embryo-fetal toxicity"], monitoring: ["Baseline + q3-month LVEF (echo/MUGA)", "Infusion-reaction precautions"], sourceIds: ["openFDA:TRAS-LABEL"] },
      { drug: "Docetaxel", commonAEs: ["Neutropenia", "Alopecia", "Neuropathy", "Fluid retention"], seriousAEs: ["Febrile neutropenia", "Severe hypersensitivity"], monitoring: ["CBC each cycle", "Premedicate with corticosteroid"], sourceIds: ["DailyMed:CARBO"] },
    ],
    doseAdjustments: [
      { drug: "Docetaxel", organ: "hepatic", basis: "ALT/AST ~2× ULN (liver metastases)", recommendation: "Caution; if bilirubin rises or transaminases >3.5× ULN with high ALP, reduce/hold docetaxel per label.", sourceIds: ["DailyMed:CARBO"] },
    ],
    contraindications: ["Confirm not pregnant before HER2 therapy (embryo-fetal toxicity).", "No anthracycline concurrent with trastuzumab."],
  },
  supportive: [
    { domain: "Palliative", recommendation: "Bone-pain management plan; consider palliative RT to symptomatic osseous sites.", rationale: "Osseous metastatic disease.", sourceIds: ["PDQ:SUPPORTIVE"] },
    { domain: "Nutrition", recommendation: "Calcium/vitamin D optimisation alongside bone-modifying agent.", rationale: "Bone health during antiresorptive therapy.", sourceIds: ["PDQ:SUPPORTIVE"] },
    { domain: "Psycho-oncology", recommendation: "Counselling for de novo metastatic diagnosis.", rationale: "High distress at metastatic presentation.", sourceIds: ["PDQ:SUPPORTIVE"] },
  ],
  evidence: [
    { citationId: "PubMed:32079404", finding: "Pertuzumab+trastuzumab+docetaxel improves OS in HER2+ MBC (CLEOPATRA).", grade: "A", pdqLevel: "1", sourceIds: ["PubMed:32079404"] },
    { citationId: "PubMed:35320900", finding: "T-DXd superior to T-DM1 in second-line HER2+ MBC.", grade: "A", pdqLevel: "1", sourceIds: ["PubMed:35320900"] },
    { citationId: "CIViC:EID77", finding: "ERBB2 amplification predicts HER2-directed therapy benefit.", grade: "A", pdqLevel: "1", sourceIds: ["CIViC:EID77"] },
  ],
  dissent: [
    {
      topic: "Role of endocrine therapy timing",
      minorityView: "Given strong ER positivity (90%), some would add endocrine therapy from the outset rather than after taxane induction.",
      argument: "HER2-dominant visceral disease usually prioritises HER2 blockade + chemo first; however the high ER fraction makes earlier endocrine integration a defensible minority position.",
      raisedBy: "Dissent / Red-Team Agent",
      sourceIds: ["PDQ:BREAST-TX"],
    },
  ],
  contradictions: [
    {
      claim: "Anthracycline-based chemotherapy concurrent with trastuzumab is appropriate.",
      conflictsWith: "openFDA label — additive cardiotoxicity; concurrent anthracycline + trastuzumab is contraindicated.",
      resolution: "Rejected by Safety agent; excluded from regimen.",
      status: "resolved",
    },
  ],
  guidelineConcordance: 96,
};

// ---------------------------------------------------------------------------
// CADX-003 — Colorectal, BRAF V600E, MSI-high, metastatic
// ---------------------------------------------------------------------------
const CRC: Playbook = {
  caseId: "CADX-003",
  caseSummary:
    "71-year-old man with right-sided colon adenocarcinoma, BRAF V600E mutant, KRAS wild-type, mismatch-repair deficient / MSI-high (sporadic, MLH1 hypermethylation), metastatic to liver. Two competing high-value strategies: first-line immunotherapy (MSI-H, KEYNOTE-177) versus BRAF-targeted triplet (BEACON). The MSI-H signal generally wins first line — a genuine board-level deliberation that the dissent agent surfaces.",
  diseaseState: {
    primary: "Ascending (right) colon adenocarcinoma, grade 2",
    histology: "Adenocarcinoma, moderately differentiated, dMMR",
    stage: "Stage IV (hepatic metastases, bilobar)",
    stageSystem: "AJCC 8th edition",
    molecularProfile: "BRAF V600E (driver) · KRAS wild-type · RNF43 frameshift (MSI signature)",
    biomarkerSummary: "MSI-High · dMMR (MLH1/PMS2 loss) · TMB 38 (high) · CEA 188",
    performanceStatus: "ECOG 1",
  },
  findings: {
    "histopath-parser": [
      { headline: "Right colon adenocarcinoma, dMMR (MLH1/PMS2 loss)", detail: "MLH1 promoter hypermethylation positive → sporadic dMMR (not Lynch). Germline counselling still offered.", severity: "critical", sourceIds: ["Synthea:GEN"], tags: ["pathology"] },
    ],
    "tmb-msi-hrd": [
      { headline: "MSI-High · TMB 38 mut/Mb (high)", detail: "Strong predictor of checkpoint-inhibitor benefit — the dominant actionable signal.", severity: "critical", sourceIds: ["TCGA:LUAD", "PubMed:33264544"], tags: ["molecular"] },
    ],
    "ihc-biomarker": [
      { headline: "MMR-deficient by IHC (MLH1/PMS2 loss, MSH2/MSH6 intact)", detail: "Concordant with MSI-High PCR; supports pembrolizumab.", severity: "notable", sourceIds: ["Synthea:GEN"], tags: ["biomarker"] },
    ],
    "ct-agent": [
      { headline: "Bilobar hepatic metastases (largest 5.3 cm), borderline para-aortic nodes", detail: "Not upfront resectable; systemic therapy first.", severity: "notable", sourceIds: ["Synthea:GEN"], tags: ["radiology"] },
    ],
    "medonc": [
      { headline: "First-line pembrolizumab (MSI-H) preferred over chemo/BRAF triplet", detail: "KEYNOTE-177: pembrolizumab doubles PFS vs chemo in MSI-H mCRC and spares chemotherapy toxicity; BRAF triplet reserved for progression.", severity: "critical", sourceIds: ["PubMed:33264544", "PDQ:CRC-TX"], tags: ["therapy"] },
    ],
    "pharmacogenomics": [
      { headline: "Check DPYD before any fluoropyrimidine; UGT1A1 before irinotecan", detail: "If chemo is chosen on later lines, PGx testing prevents severe toxicity.", severity: "warning", sourceIds: ["PharmGKB:DPYD", "PharmGKB:UGT1A1"], tags: ["molecular"] },
    ],
    "organ-function": [
      { headline: "Hb 9.4 (anaemia), mild transaminitis", detail: "Iron-deficiency anaemia from the primary; mild ALT elevation from hepatic disease. INR 2.6 on warfarin (in range).", severity: "warning", sourceIds: ["Synthea:GEN"], tags: ["labs"] },
    ],
  },
  variantWorkers: [
    { label: "BRAF p.Val600Glu", headline: "BRAF V600E — Tier I; in CRC needs EGFR co-blockade", detail: "CIViC EID2997 + EID1503: BRAF/MEK inhibition requires anti-EGFR in colorectal context (BEACON). ClinVar pathogenic.", severity: "critical", sourceIds: ["CIViC:EID2997", "ClinVar:VCV000013961", "PubMed:31566309"] },
    { label: "KRAS wild-type", headline: "RAS WT — anti-EGFR therapy is permitted", detail: "CIViC EID1503: RAS wild-type is required for anti-EGFR antibody benefit; satisfied here.", severity: "notable", sourceIds: ["CIViC:EID1503", "DGIdb:BRAF-ENCO"] },
    { label: "RNF43 frameshift", headline: "RNF43 fs — MSI-associated indel, not separately actionable", detail: "Consistent with the hypermutated/MSI phenotype.", severity: "info", sourceIds: ["TCGA:LUAD"] },
  ],
  trialWorkers: [
    { label: "NCT04930614 · BREAKWATER", headline: "Encorafenib+cetuximab±chemo (1L BRAF V600E) — eligible", detail: "First-line BRAF V600E mCRC; competes with immunotherapy given MSI-H.", severity: "notable", sourceIds: ["NCT:04930614"] },
  ],
  abstractWorkers: [
    { label: "KEYNOTE-177 (NEJM 2020)", headline: "Pembrolizumab doubles PFS vs chemo in MSI-H mCRC", detail: "Defines first-line for dMMR/MSI-H.", severity: "notable", sourceIds: ["PubMed:33264544"] },
    { label: "BEACON (NEJM 2019)", headline: "Encorafenib+cetuximab improves OS in BRAF V600E mCRC", detail: "Establishes targeted option (≥2L).", severity: "notable", sourceIds: ["PubMed:31566309"] },
  ],
  treatmentOptions: [
    {
      rank: 1,
      title: "Pembrolizumab (first-line, MSI-H)",
      intent: "palliative",
      regimen: "Pembrolizumab 200 mg IV q3w (or 400 mg q6w), continue to progression / 2 years.",
      rationale: "MSI-High/dMMR status is the dominant actionable biomarker. KEYNOTE-177 shows pembrolizumab roughly doubles PFS versus chemotherapy with a far better toxicity profile — and avoids fluoropyrimidine/irinotecan PGx risk.",
      evidence: { grade: "A", pdqLevel: "1", rationale: "Phase III PFS benefit (KEYNOTE-177).", sourceIds: ["PubMed:33264544", "PDQ:CRC-TX"] },
      lineOfTherapy: "First line",
      targets: "MSI-High / dMMR",
      sourceIds: ["PubMed:33264544", "PDQ:CRC-TX"],
    },
    {
      rank: 2,
      title: "Encorafenib + Cetuximab (BRAF-targeted)",
      intent: "palliative",
      regimen: "Encorafenib 300 mg PO daily + cetuximab 500 mg/m² IV q2w.",
      rationale: "For BRAF V600E mCRC on progression after immunotherapy, BEACON-regimen targeted therapy improves OS. RAS wild-type permits the anti-EGFR antibody. Reserve as the dominant second line.",
      evidence: { grade: "A", pdqLevel: "1", rationale: "Phase III OS benefit (BEACON).", sourceIds: ["PubMed:31566309", "CIViC:EID2997"] },
      lineOfTherapy: "Second line",
      targets: "BRAF V600E (+ EGFR co-blockade)",
      sourceIds: ["PubMed:31566309", "CIViC:EID2997", "CIViC:EID1503"],
    },
    {
      rank: 3,
      title: "Hepatic-directed therapy assessment",
      intent: "palliative",
      regimen: "Multidisciplinary review for selective internal radiation / ablation if liver-limited response.",
      rationale: "If systemic therapy converts liver disease toward resectable/oligometastatic, loco-regional consolidation may add benefit.",
      evidence: { grade: "C", pdqLevel: "3", rationale: "Selected-patient cohort evidence.", sourceIds: ["PDQ:CRC-TX"] },
      lineOfTherapy: "Adjunct",
      sourceIds: ["PDQ:CRC-TX"],
    },
  ],
  trials: [
    {
      nctId: "NCT04930614",
      title: "Encorafenib + Cetuximab ± Chemo, First-line BRAF V600E mCRC (BREAKWATER)",
      phase: "Phase III",
      matchScore: 81,
      status: "Recruiting",
      rationale: "Eligible by genotype; the board must weigh enrolment against first-line immunotherapy given MSI-H.",
      eligibility: [
        { criterion: "BRAF V600E mCRC", met: true },
        { criterion: "No prior systemic therapy for metastatic disease", met: true },
        { criterion: "ECOG 0–1", met: true, note: "ECOG 1" },
        { criterion: "Adequate organ function", met: true, note: "anaemia correctable" },
      ],
      location: "Regional academic center",
      distanceMiles: 30,
      sourceIds: ["NCT:04930614"],
    },
  ],
  pharmacy: {
    interactions: [
      { severity: "major", drugA: "Warfarin", drugB: "Cetuximab / chemo (if used)", mechanism: "Altered warfarin metabolism + mucosal bleeding risk with anti-EGFR rash/diarrhoea.", management: "If targeted line begins, monitor INR closely; consider transition to LMWH/DOAC per cardiology.", sourceIds: ["RxNav:WARF-NSAID", "openFDA:WARF-FAERS"] },
      { severity: "moderate", drugA: "Pembrolizumab", drugB: "Atorvastatin", mechanism: "No PK interaction; statin retained for cardiovascular risk.", management: "Monitor LFTs (immune hepatitis vs statin) — attribute carefully.", sourceIds: ["openFDA:PEMBRO-LABEL"] },
    ],
    toxicities: [
      { drug: "Pembrolizumab", commonAEs: ["Fatigue", "Pruritus", "Diarrhoea", "Rash"], seriousAEs: ["Immune colitis", "Hepatitis", "Pneumonitis", "Endocrinopathies (thyroid, hypophysitis)"], monitoring: ["Baseline + periodic TSH, LFTs, glucose", "Educate on irAE red flags"], sourceIds: ["openFDA:PEMBRO-LABEL"] },
      { drug: "Encorafenib + Cetuximab (2L)", commonAEs: ["Acneiform rash", "Fatigue", "Nausea", "Arthralgia"], seriousAEs: ["QTc prolongation", "Hepatotoxicity", "New cutaneous malignancies"], monitoring: ["ECG + electrolytes", "LFTs", "Dermatology surveillance"], sourceIds: ["openFDA:ENCO-LABEL"] },
    ],
    doseAdjustments: [
      { drug: "Fluoropyrimidine (if later used)", organ: "hepatic", basis: "Check DPYD genotype first", recommendation: "DPYD poor metaboliser → reduce/avoid 5-FU/capecitabine per CPIC.", sourceIds: ["PharmGKB:DPYD"] },
    ],
    contraindications: ["Sulfa allergy noted — avoid sulfonamide antimicrobials in supportive care.", "Active autoimmune disease would temper immunotherapy — none reported."],
  },
  supportive: [
    { domain: "Palliative", recommendation: "Iron repletion and transfusion threshold plan for symptomatic anaemia.", rationale: "Hb 9.4 from chronic GI blood loss.", sourceIds: ["PDQ:SUPPORTIVE"] },
    { domain: "Geriatric", recommendation: "G8 geriatric screening (age 71) to guide intensity and toxicity risk.", rationale: "Age-appropriate; informs treatment tolerance.", sourceIds: ["ASCO:GERIATRIC"] },
    { domain: "Nutrition", recommendation: "Dietitian review for diabetes + oncology nutrition (HbA1c 7.4).", rationale: "Concurrent T2DM and cancer cachexia risk.", sourceIds: ["PDQ:SUPPORTIVE"] },
  ],
  evidence: [
    { citationId: "PubMed:33264544", finding: "Pembrolizumab doubles PFS vs chemo in MSI-H/dMMR mCRC (KEYNOTE-177).", grade: "A", pdqLevel: "1", sourceIds: ["PubMed:33264544"] },
    { citationId: "PubMed:31566309", finding: "Encorafenib+cetuximab improves OS in BRAF V600E mCRC (BEACON).", grade: "A", pdqLevel: "1", sourceIds: ["PubMed:31566309"] },
    { citationId: "CIViC:EID2997", finding: "BRAF V600E predicts BRAF-targeted therapy benefit (with EGFR co-blockade in CRC).", grade: "A", pdqLevel: "1", sourceIds: ["CIViC:EID2997"] },
  ],
  dissent: [
    {
      topic: "First-line immunotherapy vs BRAF triplet",
      minorityView: "Given the aggressive biology of BRAF V600E mCRC, some would start the BRAF-targeted (or chemo+BRAF) regimen first rather than immunotherapy.",
      argument:
        "BRAF V600E confers poor prognosis and a subset of MSI-H tumours progress rapidly on IO. A minority view favours the targeted triplet up front (or a clinical trial), accepting that KEYNOTE-177 still supports IO as the population-level first choice. This is the central board deliberation.",
      raisedBy: "Dissent / Red-Team Agent",
      sourceIds: ["PubMed:33264544", "PubMed:31566309"],
    },
    {
      topic: "Anticoagulation strategy",
      minorityView: "Continue warfarin vs switch to a DOAC before systemic therapy.",
      argument: "Cancer-associated thrombosis guidance favours LMWH/DOAC over warfarin; the choice interacts with future anti-EGFR therapy and bleeding risk.",
      raisedBy: "Pharmacy / Red-Team",
      sourceIds: ["openFDA:WARF-FAERS"],
    },
  ],
  contradictions: [
    {
      claim: "BRAF V600E colorectal cancer responds to BRAF inhibitor monotherapy like melanoma.",
      conflictsWith: "CIViC EID2997 — in CRC, EGFR reactivation causes resistance; EGFR co-blockade is required (BEACON).",
      resolution: "Corrected by Contradiction Checker; regimen specifies cetuximab co-blockade.",
      status: "resolved",
    },
  ],
  guidelineConcordance: 95,
};

export const PLAYBOOKS: Record<string, Playbook> = {
  "CADX-001": NSCLC,
  "CADX-002": BREAST,
  "CADX-003": CRC,
};

export function getPlaybook(caseId: string): Playbook | undefined {
  return PLAYBOOKS[caseId];
}
