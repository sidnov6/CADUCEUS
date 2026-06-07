import type { PatientCase } from "@/lib/types";

// ============================================================================
// Synthetic patient cases (the demo backbone, §10).
// Fully synthetic / de-identified — no PHI. These are the Gold "Patient Case"
// objects the agents consume. Three cancer types exercise distinct reasoning
// paths: oncogene-addicted (targeted), HER2 (antibody), and MSI-H (immuno).
// ============================================================================

export const CASES: PatientCase[] = [
  // ------------------------------------------------------------------ NSCLC
  {
    id: "CADX-001",
    source: "Synthea",
    cancerType: "Non-Small Cell Lung Cancer (adenocarcinoma)",
    oneLiner:
      "64F never-smoker, EGFR exon 19-deleted lung adenocarcinoma, stage IV with solitary brain metastasis.",
    demographics: {
      mrn: "SYN-7741-0001",
      name: "Patient A (synthetic)",
      age: 64,
      sex: "female",
      ecog: 1,
      smokingStatus: "Never smoker",
      ancestry: "East Asian",
    },
    problems: [
      "Invasive adenocarcinoma of the right upper lobe",
      "Solitary left frontal brain metastasis",
      "History of provoked DVT (2 years prior)",
      "Stage 3a chronic kidney disease",
    ],
    medications: [
      { name: "Warfarin", rxnorm: "11289", indication: "prior DVT" },
      { name: "Amlodipine", rxnorm: "17767", indication: "hypertension" },
      { name: "Omeprazole", rxnorm: "7646", indication: "GERD" },
      { name: "Citalopram", rxnorm: "2556", indication: "depression" },
      { name: "Ibuprofen PRN", rxnorm: "5640", indication: "arthralgia" },
    ],
    allergies: ["Penicillin (rash)"],
    pathology: {
      specimen: "CT-guided core biopsy, right upper lobe mass",
      diagnosis: "Invasive adenocarcinoma, acinar-predominant",
      histology: "Adenocarcinoma",
      grade: "Grade 2 (moderately differentiated)",
      ihc: [
        { marker: "TTF-1", result: "Positive (diffuse)" },
        { marker: "Napsin A", result: "Positive" },
        { marker: "p40", result: "Negative" },
        { marker: "PD-L1 (22C3)", result: "TPS 5% (low)" },
        { marker: "ALK (D5F3)", result: "Negative" },
        { marker: "ROS1", result: "Negative" },
      ],
      reportText:
        "Sections show an infiltrating malignant epithelial neoplasm forming acinar and lepidic structures. Tumour cells are TTF-1 and Napsin A positive, p40 negative, consistent with pulmonary adenocarcinoma, acinar predominant, moderately differentiated. PD-L1 (22C3) tumour proportion score 5%. ALK and ROS1 immunostains negative. Reflex molecular panel performed.",
    },
    imaging: [
      {
        id: "IMG-CT-001",
        modality: "CT",
        bodyPart: "Chest",
        date: "2026-05-12",
        reportText:
          "3.2 cm spiculated mass in the right upper lobe abutting the major fissure. Enlarged right paratracheal (4R, 1.6 cm) and subcarinal (station 7, 1.4 cm) lymph nodes. No pleural effusion. Findings compatible with primary lung malignancy with mediastinal nodal involvement.",
        imageUrl: "/imaging/ct-chest.svg",
      },
      {
        id: "IMG-PET-001",
        modality: "PET",
        bodyPart: "Whole body",
        date: "2026-05-15",
        reportText:
          "Intensely FDG-avid RUL mass (SUVmax 11.4) with avid 4R and station 7 nodes (SUVmax 6.8). No FDG-avid distant disease below the diaphragm.",
        imageUrl: "/imaging/pet.svg",
      },
      {
        id: "IMG-MRI-001",
        modality: "MRI",
        bodyPart: "Brain",
        date: "2026-05-16",
        reportText:
          "Solitary 0.9 cm enhancing lesion in the left frontal lobe with minimal surrounding vasogenic oedema, compatible with a solitary brain metastasis. No leptomeningeal enhancement.",
        imageUrl: "/imaging/mri-brain.svg",
      },
    ],
    variants: [
      {
        id: "VAR-001",
        gene: "EGFR",
        hgvsp: "p.Glu746_Ala750del",
        hgvsc: "c.2235_2249del",
        type: "indel",
        vaf: 0.32,
        zygosity: "heterozygous",
        origin: "somatic",
        consequence: "Exon 19 in-frame deletion",
      },
      {
        id: "VAR-002",
        gene: "TP53",
        hgvsp: "p.Arg175His",
        hgvsc: "c.524G>A",
        type: "SNV",
        vaf: 0.41,
        zygosity: "heterozygous",
        origin: "somatic",
        consequence: "Missense (DNA-binding domain)",
      },
    ],
    biomarkers: [
      { name: "TMB", value: "4.2 mut/Mb (low)", method: "panel" },
      { name: "MSI", value: "Stable (MSS)", method: "PCR" },
      { name: "PD-L1 TPS", value: "5%", method: "IHC 22C3" },
    ],
    labs: [
      { name: "Creatinine", loinc: "2160-0", value: 1.3, unit: "mg/dL", refLow: 0.6, refHigh: 1.1, flag: "high" },
      { name: "eGFR", loinc: "33914-3", value: 52, unit: "mL/min/1.73m²", refLow: 60, refHigh: 120, flag: "low" },
      { name: "ALT", loinc: "1742-6", value: 24, unit: "U/L", refLow: 7, refHigh: 56, flag: "normal" },
      { name: "Total bilirubin", loinc: "1975-2", value: 0.7, unit: "mg/dL", refLow: 0.1, refHigh: 1.2, flag: "normal" },
      { name: "Hemoglobin", loinc: "718-7", value: 12.6, unit: "g/dL", refLow: 12, refHigh: 16, flag: "normal" },
      { name: "Platelets", loinc: "777-3", value: 244, unit: "10^3/µL", refLow: 150, refHigh: 400, flag: "normal" },
      { name: "INR", loinc: "6301-6", value: 2.4, unit: "", refLow: 2.0, refHigh: 3.0, flag: "normal" },
      { name: "QTc", loinc: "8634-8", value: 448, unit: "ms", refLow: 350, refHigh: 450, flag: "normal" },
    ],
    timeline: [
      { date: "2026-04-28", label: "Presented with persistent cough + 6 kg weight loss", kind: "encounter" },
      { date: "2026-05-12", label: "CT chest — RUL mass + mediastinal adenopathy", kind: "imaging" },
      { date: "2026-05-14", label: "CT-guided core biopsy of RUL mass", kind: "procedure" },
      { date: "2026-05-15", label: "Staging PET/CT", kind: "imaging" },
      { date: "2026-05-16", label: "MRI brain — solitary frontal metastasis", kind: "imaging" },
      { date: "2026-05-20", label: "Pathology + NGS panel resulted", kind: "lab" },
      { date: "2026-05-26", label: "Referred to molecular tumor board", kind: "encounter" },
    ],
  },

  // ------------------------------------------------------------------ BREAST
  {
    id: "CADX-002",
    source: "TCGA",
    cancerType: "Breast Carcinoma (HER2-positive, HR-positive)",
    oneLiner:
      "58F with HER2-positive, ER-positive invasive ductal carcinoma, de novo metastatic to liver and bone.",
    demographics: {
      mrn: "SYN-7741-0002",
      name: "Patient B (synthetic)",
      age: 58,
      sex: "female",
      ecog: 0,
      ancestry: "European",
    },
    problems: [
      "Invasive ductal carcinoma, left breast",
      "Hepatic metastases",
      "Osseous metastases (thoracic spine, pelvis)",
      "Hypothyroidism",
    ],
    medications: [
      { name: "Levothyroxine", rxnorm: "10582", indication: "hypothyroidism" },
      { name: "Lisinopril", rxnorm: "29046", indication: "hypertension" },
      { name: "Calcium + Vitamin D", indication: "bone health" },
    ],
    allergies: ["No known drug allergies"],
    pathology: {
      specimen: "Core biopsy, left breast + liver lesion biopsy",
      diagnosis: "Invasive ductal carcinoma, no special type",
      histology: "Invasive ductal carcinoma",
      grade: "Grade 3 (poorly differentiated)",
      ihc: [
        { marker: "ER", result: "Positive (90%, strong)" },
        { marker: "PR", result: "Positive (40%)" },
        { marker: "HER2 (IHC)", result: "3+ (positive)" },
        { marker: "HER2 (ISH)", result: "Amplified, ratio 6.2" },
        { marker: "Ki-67", result: "45%" },
      ],
      reportText:
        "Invasive ductal carcinoma, NST, Nottingham grade 3. ER strongly positive (90%), PR positive (40%). HER2 immunohistochemistry 3+, confirmed amplified by dual-probe ISH (HER2/CEP17 ratio 6.2). Liver core confirms metastatic carcinoma of breast origin (GATA3 positive).",
    },
    imaging: [
      {
        id: "IMG-CT-002",
        modality: "CT",
        bodyPart: "Chest/Abdomen/Pelvis",
        date: "2026-05-08",
        reportText:
          "Multiple hypodense hepatic lesions (largest 4.1 cm, segment VII). Sclerotic osseous lesions in T8, T11 and right iliac bone. No pulmonary nodules. Findings consistent with metastatic breast carcinoma.",
        imageUrl: "/imaging/ct-abdomen.svg",
      },
      {
        id: "IMG-BONE-002",
        modality: "PET",
        bodyPart: "Whole body",
        date: "2026-05-09",
        reportText:
          "FDG-avid hepatic and osseous lesions. SUVmax hepatic 8.9. No CNS imaging performed; patient asymptomatic neurologically.",
        imageUrl: "/imaging/pet.svg",
      },
    ],
    variants: [
      {
        id: "VAR-101",
        gene: "ERBB2",
        type: "CNV",
        consequence: "High-level amplification",
        origin: "somatic",
      },
      {
        id: "VAR-102",
        gene: "PIK3CA",
        hgvsp: "p.His1047Arg",
        hgvsc: "c.3140A>G",
        type: "SNV",
        vaf: 0.28,
        origin: "somatic",
        consequence: "Missense (kinase domain, activating)",
      },
      {
        id: "VAR-103",
        gene: "TP53",
        hgvsp: "p.Arg273Cys",
        type: "SNV",
        vaf: 0.36,
        origin: "somatic",
        consequence: "Missense",
      },
    ],
    biomarkers: [
      { name: "HER2", value: "Amplified (ISH ratio 6.2, IHC 3+)", method: "IHC/ISH" },
      { name: "Hormone receptor", value: "ER+ / PR+", method: "IHC" },
      { name: "TMB", value: "6.1 mut/Mb", method: "panel" },
    ],
    labs: [
      { name: "ALT", loinc: "1742-6", value: 78, unit: "U/L", refLow: 7, refHigh: 56, flag: "high" },
      { name: "AST", loinc: "1920-8", value: 84, unit: "U/L", refLow: 10, refHigh: 40, flag: "high" },
      { name: "Total bilirubin", loinc: "1975-2", value: 1.0, unit: "mg/dL", refLow: 0.1, refHigh: 1.2, flag: "normal" },
      { name: "Creatinine", loinc: "2160-0", value: 0.8, unit: "mg/dL", refLow: 0.6, refHigh: 1.1, flag: "normal" },
      { name: "LVEF (echo)", loinc: "10230-1", value: 62, unit: "%", refLow: 55, refHigh: 70, flag: "normal" },
      { name: "Alkaline phosphatase", loinc: "6768-6", value: 156, unit: "U/L", refLow: 44, refHigh: 121, flag: "high" },
    ],
    timeline: [
      { date: "2026-04-30", label: "Palpable left breast mass + RUQ discomfort", kind: "encounter" },
      { date: "2026-05-05", label: "Breast core biopsy — IDC grade 3", kind: "procedure" },
      { date: "2026-05-08", label: "Staging CT — hepatic + osseous metastases", kind: "imaging" },
      { date: "2026-05-11", label: "Liver biopsy confirms metastasis; HER2 amplified", kind: "lab" },
      { date: "2026-05-18", label: "Baseline echocardiogram (LVEF 62%)", kind: "procedure" },
      { date: "2026-05-24", label: "Referred to molecular tumor board", kind: "encounter" },
    ],
  },

  // ------------------------------------------------------------------ CRC
  {
    id: "CADX-003",
    source: "TCGA",
    cancerType: "Colorectal Adenocarcinoma (BRAF V600E, MSI-high)",
    oneLiner:
      "71M with right-sided colon adenocarcinoma, BRAF V600E mutant, mismatch-repair deficient (MSI-high), metastatic to liver.",
    demographics: {
      mrn: "SYN-7741-0003",
      name: "Patient C (synthetic)",
      age: 71,
      sex: "male",
      ecog: 1,
      ancestry: "European",
    },
    problems: [
      "Right colon adenocarcinoma",
      "Hepatic metastases (bilobar)",
      "Iron-deficiency anaemia",
      "Type 2 diabetes mellitus",
      "Atrial fibrillation",
    ],
    medications: [
      { name: "Metformin", rxnorm: "6809", indication: "type 2 diabetes" },
      { name: "Atorvastatin", rxnorm: "83367", indication: "hyperlipidaemia" },
      { name: "Warfarin", rxnorm: "11289", indication: "atrial fibrillation" },
      { name: "Ferrous sulfate", rxnorm: "4441", indication: "iron deficiency" },
    ],
    allergies: ["Sulfa (hives)"],
    pathology: {
      specimen: "Colonoscopic biopsy, ascending colon + liver biopsy",
      diagnosis: "Invasive adenocarcinoma, moderately differentiated",
      histology: "Adenocarcinoma",
      grade: "Grade 2",
      ihc: [
        { marker: "MLH1", result: "Loss of expression" },
        { marker: "PMS2", result: "Loss of expression" },
        { marker: "MSH2", result: "Intact" },
        { marker: "MSH6", result: "Intact" },
        { marker: "CDX2", result: "Positive" },
      ],
      reportText:
        "Invasive adenocarcinoma, moderately differentiated, arising in the ascending colon. Mismatch-repair IHC shows loss of MLH1 and PMS2 with intact MSH2/MSH6, consistent with a mismatch-repair-deficient (dMMR) tumour. MLH1 promoter hypermethylation positive (sporadic). Liver biopsy confirms metastatic colonic adenocarcinoma.",
    },
    imaging: [
      {
        id: "IMG-CT-003",
        modality: "CT",
        bodyPart: "Abdomen/Pelvis",
        date: "2026-05-02",
        reportText:
          "Circumferential wall thickening of the ascending colon with pericolonic stranding. Multiple bilobar hepatic metastases (largest 5.3 cm, segment VIII). No ascites. Borderline para-aortic nodes.",
        imageUrl: "/imaging/ct-abdomen.svg",
      },
    ],
    variants: [
      {
        id: "VAR-201",
        gene: "BRAF",
        hgvsp: "p.Val600Glu",
        hgvsc: "c.1799T>A",
        type: "SNV",
        vaf: 0.38,
        origin: "somatic",
        consequence: "Missense (activating, class I)",
      },
      {
        id: "VAR-202",
        gene: "KRAS",
        type: "SNV",
        consequence: "Wild-type (no activating mutation detected)",
        origin: "somatic",
      },
      {
        id: "VAR-203",
        gene: "RNF43",
        hgvsp: "p.Gly659fs",
        type: "indel",
        vaf: 0.3,
        origin: "somatic",
        consequence: "Frameshift (MSI-associated)",
      },
    ],
    biomarkers: [
      { name: "MSI", value: "MSI-High", method: "PCR + NGS" },
      { name: "MMR", value: "Deficient (MLH1/PMS2 loss)", method: "IHC" },
      { name: "TMB", value: "38 mut/Mb (high)", method: "panel" },
      { name: "CEA", value: "188 ng/mL (elevated)", method: "serum" },
    ],
    labs: [
      { name: "Hemoglobin", loinc: "718-7", value: 9.4, unit: "g/dL", refLow: 13, refHigh: 17, flag: "low" },
      { name: "Creatinine", loinc: "2160-0", value: 1.0, unit: "mg/dL", refLow: 0.7, refHigh: 1.3, flag: "normal" },
      { name: "ALT", loinc: "1742-6", value: 61, unit: "U/L", refLow: 7, refHigh: 56, flag: "high" },
      { name: "Total bilirubin", loinc: "1975-2", value: 1.1, unit: "mg/dL", refLow: 0.1, refHigh: 1.2, flag: "normal" },
      { name: "INR", loinc: "6301-6", value: 2.6, unit: "", refLow: 2.0, refHigh: 3.0, flag: "normal" },
      { name: "CEA", loinc: "2039-6", value: 188, unit: "ng/mL", refLow: 0, refHigh: 5, flag: "high" },
      { name: "HbA1c", loinc: "4548-4", value: 7.4, unit: "%", refLow: 4, refHigh: 5.6, flag: "high" },
    ],
    timeline: [
      { date: "2026-04-18", label: "Iron-deficiency anaemia + change in bowel habit", kind: "encounter" },
      { date: "2026-04-25", label: "Colonoscopy — obstructing ascending colon mass", kind: "procedure" },
      { date: "2026-05-02", label: "Staging CT — bilobar liver metastases", kind: "imaging" },
      { date: "2026-05-06", label: "Liver biopsy + MMR/NGS testing", kind: "lab" },
      { date: "2026-05-20", label: "MSI-H, BRAF V600E, KRAS WT resulted", kind: "lab" },
      { date: "2026-05-27", label: "Referred to molecular tumor board", kind: "encounter" },
    ],
  },
];

export function getCase(id: string): PatientCase | undefined {
  return CASES.find((c) => c.id === id);
}
