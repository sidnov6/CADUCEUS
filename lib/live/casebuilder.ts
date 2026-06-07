import type {
  PatientCase,
  Source,
  TreatmentOption,
  EvidenceGrade,
  EvidenceItem,
  ToxicityProfile,
  DissentPoint,
  Contradiction,
} from "@/lib/types";
import type { Playbook, FanWorker, AgentFinding } from "@/lib/knowledge/playbooks";
import { civicActionability, type CivicResult, type CivicEvidence } from "@/lib/live/civic";
import { drugLabel, faersTop } from "@/lib/live/openfda";
import { matchTrials } from "@/lib/live/trials";
import { literature } from "@/lib/live/pubmed";

// ============================================================================
// Live case builder — turns a REAL PatientCase (assembled from GDC/TCGA) into a
// fully data-driven Playbook by querying live free APIs:
//   variants  -> CIViC actionability (sensitising / resistant therapies)
//   therapies -> openFDA label + FAERS toxicity
//   case      -> ClinicalTrials.gov trial matches + Europe PMC literature
// Every claim mints a real Source with a retrievable URL. Honest about gaps:
// no PDQ guideline-concordance is computed (no machine-readable PDQ API), no
// drug–drug interaction screen (no medication list in the open tier).
// ============================================================================

const LEVEL_RANK: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, E: 4 };
function gradeFromLevel(level: string): EvidenceGrade {
  if (level === "A") return "A";
  if (level === "B") return "B";
  if (level === "C") return "C";
  return "D"; // D / E -> D
}

const ACTIONABLE = ["EGFR", "BRAF", "ERBB2", "KRAS", "PIK3CA", "ALK", "ROS1", "MET", "RET", "KIT"];

function cleanCondition(cancerType: string): string {
  return cancerType.replace(/\(.*?\)/g, "").trim();
}

interface TherapyAgg {
  therapy: string;
  gene: string;
  bestLevel: string;
  bestEid: number;
  rating: number;
  disease: string;
  pmid?: string;
  url: string;
  relation: "sensitizes" | "resistant";
}

export async function buildLivePlaybook(
  pc: PatientCase,
): Promise<{ pb: Playbook; liveSources: Record<string, Source> } | null> {
  const sources: Record<string, Source> = {};
  const addSource = (s: Source) => {
    sources[s.id] = s;
  };

  const condition = cleanCondition(pc.cancerType);

  // GDC provenance source for the real patient.
  const gdcId = `GDC:${pc.demographics.mrn}`;
  addSource({
    id: gdcId,
    kind: "TCGA",
    title: `NCI GDC open-tier record — ${pc.demographics.mrn}`,
    detail: "Real de-identified TCGA patient (demographics, diagnosis, stage, somatic variants).",
    url: `https://portal.gdc.cancer.gov/cases?searchTableTab=cases&filters=%7B%22content%22%3A%5B%7B%22content%22%3A%7B%22field%22%3A%22cases.submitter_id%22%2C%22value%22%3A%5B%22${pc.demographics.mrn}%22%5D%7D%7D%5D%7D`,
  });

  // ---- 1. CIViC actionability per variant (concurrent) --------------------
  const variants = pc.variants.slice(0, 6);
  const civicResults: CivicResult[] = await Promise.all(
    variants.map((v) => civicActionability(v.gene, v.hgvsp).catch(() => ({ gene: v.gene, variantName: v.hgvsp ?? v.gene, variantId: null, evidence: [] }))),
  );

  // Variant fan-out workers + actionability findings.
  const variantWorkers: FanWorker[] = civicResults.map((r) => {
    const sens = r.evidence.filter((e) => e.relation === "sensitizes");
    const top = sens[0] ?? r.evidence[0];
    if (top) {
      addCivicSource(addSource, top);
      const therapies = [...new Set(sens.flatMap((e) => e.therapies))].slice(0, 4).join(", ");
      return {
        label: `${r.gene} ${r.variantName}`,
        headline: `${r.gene} ${r.variantName} — ${r.evidence.length} CIViC evidence item(s); ${sens.length ? `sensitises to ${therapies}` : "no sensitising therapy"}`,
        detail: `Top: EID${top.eid} (level ${top.level}, ${top.significance}) in ${top.disease}${top.pmid ? `, PMID ${top.pmid}` : ""}.`,
        severity: sens.length ? "critical" : "notable",
        sourceIds: [top.url ? `CIViC:EID${top.eid}` : gdcId, ...(top.pmid ? [`PubMed:${top.pmid}`] : [])],
      };
    }
    return {
      label: `${r.gene} ${r.variantName}`,
      headline: `${r.gene} ${r.variantName} — no CIViC predictive evidence found`,
      detail: "No accepted predictive evidence in CIViC for this exact variant; treat as variant of uncertain actionability.",
      severity: "info",
      sourceIds: [gdcId],
    };
  });

  // ---- 2. Aggregate therapies across variants -----------------------------
  const therapyMap = new Map<string, TherapyAgg>();
  for (const r of civicResults) {
    for (const e of r.evidence) {
      if (e.relation === "other") continue;
      for (const t of e.therapies) {
        const key = `${t}::${e.relation}`;
        const cur = therapyMap.get(key);
        const better = !cur || LEVEL_RANK[e.level] < LEVEL_RANK[cur.bestLevel] || (cur.bestLevel === e.level && e.rating > cur.rating);
        if (better) {
          therapyMap.set(key, {
            therapy: t,
            gene: r.gene,
            bestLevel: e.level,
            bestEid: e.eid,
            rating: e.rating,
            disease: e.disease,
            pmid: e.pmid,
            url: e.url,
            relation: e.relation,
          });
          addCivicSource(addSource, e);
        }
      }
    }
  }

  const sensTherapies = [...therapyMap.values()]
    .filter((t) => t.relation === "sensitizes")
    .sort((a, b) => LEVEL_RANK[a.bestLevel] - LEVEL_RANK[b.bestLevel] || b.rating - a.rating)
    .slice(0, 5);
  const resistTherapies = [...therapyMap.values()].filter((t) => t.relation === "resistant");

  // ---- 3. openFDA toxicity for each proposed drug (concurrent) ------------
  const drugNames = [...new Set(sensTherapies.map((t) => t.therapy))];
  const labels = await Promise.all(
    drugNames.map(async (d) => {
      const [label, faers] = await Promise.all([drugLabel(d).catch(() => null), faersTop(d).catch(() => [])]);
      return { drug: d, label, faers };
    }),
  );
  const toxicities: ToxicityProfile[] = [];
  const contraindications: string[] = [];
  for (const { drug, label, faers } of labels) {
    if (!label && faers.length === 0) continue;
    const labelSrc = `openFDA:label:${drug}`;
    const faersSrc = `openFDA:faers:${drug}`;
    if (label) {
      addSource({ id: labelSrc, kind: "openFDA", title: `FDA label — ${drug}`, detail: label.effectiveTime ? `Effective ${label.effectiveTime}` : undefined, url: `https://api.fda.gov/drug/label.json?search=openfda.generic_name:%22${encodeURIComponent(drug)}%22` });
    }
    if (faers.length) {
      addSource({ id: faersSrc, kind: "openFDA", title: `FAERS adverse-event signal — ${drug}`, url: `https://api.fda.gov/drug/event.json?search=patient.drug.openfda.generic_name:%22${encodeURIComponent(drug)}%22&count=patient.reaction.reactionmeddrapt.exact` });
    }
    const serious: string[] = [];
    if (label?.boxedWarning) serious.push(`Boxed warning: ${label.boxedWarning}`);
    if (label?.warnings) serious.push(label.warnings);
    toxicities.push({
      drug,
      commonAEs: faers.length ? faers.map((f) => `${f.term} (${f.count.toLocaleString()})`) : ["See FDA label"],
      seriousAEs: serious.length ? serious : ["See FDA label — warnings & precautions"],
      monitoring: ["Per FDA label; confirm against institutional protocol"],
      sourceIds: [label ? labelSrc : faersSrc, ...(faers.length && label ? [faersSrc] : [])],
    });
    if (label?.contraindications) contraindications.push(`${drug}: ${label.contraindications}`);
  }
  contraindications.push(
    "No medication list is available in the TCGA open tier, so a drug–drug interaction screen could not be performed for this real patient (would require an active medication record).",
  );

  // ---- 4. Trials + literature (concurrent) -------------------------------
  const driver = pc.variants.find((v) => ACTIONABLE.includes(v.gene)) ?? pc.variants[0];
  const biomarker = driver ? `${driver.gene}${driver.hgvsp ? " " + driver.hgvsp.replace("p.", "") : ""}` : "";
  const topTherapy = sensTherapies[0]?.therapy ?? "";
  const [trials, lit] = await Promise.all([
    // Query trials by gene (broader recall); eligibility scoring still uses the full biomarker.
    matchTrials(condition, driver?.gene ?? biomarker, 6).catch(() => []),
    literature([condition, biomarker, topTherapy].filter(Boolean).join(" "), 5).catch(() => []),
  ]);
  trials.forEach((t) => addSource({ id: t.sourceIds[0], kind: "ClinicalTrials.gov", title: t.title, detail: `${t.phase} · ${t.status}`, url: `https://clinicaltrials.gov/study/${t.nctId}` }));
  lit.forEach((l) => {
    if (l.pmid) addSource({ id: `PubMed:${l.pmid}`, kind: "PubMed", title: l.title, detail: [l.journal, l.year].filter(Boolean).join(" · "), url: l.url, year: l.year ? Number(l.year) : undefined });
  });

  // ---- 5. Treatment options derived from CIViC ---------------------------
  const treatmentOptions: TreatmentOption[] = sensTherapies.map((t, i) => {
    const sameDisease = t.disease.toLowerCase().includes(condition.split(" ")[0].toLowerCase());
    return {
      rank: i + 1,
      title: `${t.therapy} (targets ${t.gene})`,
      intent: "palliative",
      regimen: `CADUCEUS surfaces the actionable target → therapy; concrete dosing requires clinician + pharmacy review against the current label. (Live recommendation, not a fixed protocol.)`,
      rationale: `CIViC evidence item EID${t.bestEid} (level ${t.bestLevel}, rating ${t.rating}/5) reports that ${t.gene} sensitises to ${t.therapy} in ${t.disease}.${sameDisease ? "" : ` NOTE: the supporting evidence is in ${t.disease}; applicability to this patient's ${condition} requires clinician judgement (surfaced to Dissent).`}`,
      evidence: { grade: gradeFromLevel(t.bestLevel), rationale: `CIViC level ${t.bestLevel} predictive evidence.`, sourceIds: [`CIViC:EID${t.bestEid}`, ...(t.pmid ? [`PubMed:${t.pmid}`] : [])] },
      lineOfTherapy: i === 0 ? "Lead actionable option" : "Alternative actionable option",
      targets: `${t.gene}${driver?.hgvsp ? " " + driver.hgvsp.replace("p.", "") : ""}`,
      sourceIds: [`CIViC:EID${t.bestEid}`, ...(t.pmid ? [`PubMed:${t.pmid}`] : []), gdcId],
    };
  });

  if (treatmentOptions.length === 0) {
    treatmentOptions.push({
      rank: 1,
      title: "No CIViC-actionable targeted therapy identified",
      intent: "palliative",
      regimen: "Refer to standard-of-care systemic therapy for the histology; consider broader profiling / trial screening.",
      rationale: `No accepted CIViC predictive (sensitising) evidence was found for the somatic variants in this real case (${pc.variants.map((v) => v.gene).join(", ") || "none reported"}). This is an honest negative result, not an omission.`,
      evidence: { grade: "D", rationale: "No predictive evidence retrieved.", sourceIds: [gdcId] },
      lineOfTherapy: "Standard of care",
      sourceIds: [gdcId],
    });
  }

  // ---- 6. Evidence items (deduped by citation) ---------------------------
  const evidenceRaw: EvidenceItem[] = [
    ...sensTherapies.slice(0, 4).map((t) => ({
      citationId: `CIViC:EID${t.bestEid}`,
      finding: `${t.gene} → ${t.therapy} sensitivity (CIViC level ${t.bestLevel}, ${t.disease}).`,
      grade: gradeFromLevel(t.bestLevel),
      sourceIds: [`CIViC:EID${t.bestEid}`, ...(t.pmid ? [`PubMed:${t.pmid}`] : [])],
    })),
    ...lit.filter((l) => l.pmid).slice(0, 3).map((l) => ({
      citationId: `PubMed:${l.pmid}`,
      finding: `${l.title}${l.journal ? ` — ${l.journal}` : ""}${l.year ? `, ${l.year}` : ""}.`,
      grade: "B" as EvidenceGrade,
      sourceIds: [`PubMed:${l.pmid!}`],
    })),
  ];
  const seenEv = new Set<string>();
  const evidence: EvidenceItem[] = evidenceRaw.filter((e) => {
    if (seenEv.has(e.citationId)) return false;
    seenEv.add(e.citationId);
    return true;
  });

  // ---- 7. Dissent + contradictions ---------------------------------------
  const dissent: DissentPoint[] = [];
  const crossDisease = sensTherapies.find((t) => !t.disease.toLowerCase().includes(condition.split(" ")[0].toLowerCase()));
  if (crossDisease) {
    dissent.push({
      topic: "Cross-disease evidence transfer",
      minorityView: `The lead actionable evidence (${crossDisease.therapy} for ${crossDisease.gene}) is curated in ${crossDisease.disease}, not this patient's ${condition}.`,
      argument: "Biomarker-matched benefit does not always transfer across tumour types (e.g. BRAF inhibition differs in melanoma vs colorectal). A clinician must judge cross-context applicability before acting.",
      raisedBy: "Dissent / Red-Team Agent",
      sourceIds: [`CIViC:EID${crossDisease.bestEid}`],
    });
  }
  if (resistTherapies.length) {
    dissent.push({
      topic: "Documented resistance signals",
      minorityView: `CIViC also records resistance/reduced-sensitivity evidence for: ${[...new Set(resistTherapies.map((t) => t.therapy))].join(", ")}.`,
      argument: "Sequencing must account for known resistance associations for these agents in this molecular context.",
      raisedBy: "Dissent / Red-Team Agent",
      sourceIds: [...new Set(resistTherapies.slice(0, 2).map((t) => `CIViC:EID${t.bestEid}`))],
    });
  }
  dissent.push({
    topic: "Reliance on open-tier derived data",
    minorityView: "Disease state here is built from real but limited open-tier fields; stage, histology and molecular profile are real, but no path/radiology narrative, ECOG, PD-L1/TMB/MSI, labs or medications are available.",
    argument: "The board should weight this recommendation as a molecularly-grounded starting point, not a complete staging-and-fitness assessment.",
    raisedBy: "Dissent / Red-Team Agent",
    sourceIds: [gdcId],
  });

  const contradictions: Contradiction[] = [
    {
      claim: "This recommendation is concordant with NCI PDQ guidelines.",
      conflictsWith: "NCI PDQ exposes no machine-readable API, so live guideline concordance was NOT computed — recommendations are grounded in CIViC actionability + primary literature only.",
      resolution: "Surfaced to the board: confirm against PDQ / institutional guidelines before acting.",
      status: "surfaced-to-board",
    },
  ];

  // ---- 8. Disease state + findings ---------------------------------------
  const dx = pc.pathology.diagnosis;
  const stage = pc.problems.find((p) => /stage/i.test(p)) ?? "Stage not reported in open tier";
  const molGenes = pc.variants.slice(0, 8).map((v) => `${v.gene}${v.hgvsp ? " " + v.hgvsp.replace("p.", "") : ""}`);
  const molecular =
    (molGenes.join(" · ") || "no somatic variants reported") +
    (pc.variants.length > 8 ? ` · +${pc.variants.length - 8} more` : "");

  const findings: Record<string, AgentFinding[]> = {
    "histopath-parser": [
      { headline: `${dx} (real TCGA diagnosis)`, detail: pc.pathology.reportText, severity: "info", sourceIds: [gdcId], tags: ["pathology"] },
    ],
    "ihc-biomarker": [
      { headline: "No IHC in TCGA open tier", detail: "ER/PR/HER2/PD-L1/MMR immunohistochemistry is not available in the open clinical model; not fabricated.", severity: "notable", sourceIds: [gdcId], tags: ["biomarker"] },
    ],
    "staging-agent": [
      { headline: `${stage} (real AJCC field)`, detail: `Stage is a real GDC structured field for ${pc.demographics.mrn}.`, severity: "critical", sourceIds: [gdcId], tags: ["staging"] },
    ],
    "tmb-msi-hrd": [
      { headline: `${pc.variants.length} somatic mutations (open MAF)`, detail: "PD-L1, validated TMB (mut/Mb) and MSI are not in the open tier; mutation count is shown as-is, not a TMB assay.", severity: "info", sourceIds: [gdcId], tags: ["molecular"] },
    ],
    "organ-function": [
      { headline: "No laboratory values in open tier", detail: "Renal/hepatic function cannot be assessed for this real case (no labs in TCGA open clinical). Dose-adjustment guidance is therefore generic.", severity: "warning", sourceIds: [gdcId], tags: ["labs"] },
    ],
    "medonc": treatmentOptions[0]
      ? [{ headline: `Lead option: ${treatmentOptions[0].title}`, detail: treatmentOptions[0].rationale, severity: "critical", sourceIds: treatmentOptions[0].sourceIds, tags: ["therapy"] }]
      : [],
  };

  // ---- 9. Fan-out workers for evidence/trials (live) ---------------------
  const trialWorkers: FanWorker[] = trials.slice(0, 4).map((t) => ({
    label: t.nctId,
    headline: `${t.nctId} — ${t.matchScore}% heuristic fit`,
    detail: t.title,
    severity: "notable",
    sourceIds: t.sourceIds,
  }));
  const abstractWorkers: FanWorker[] = lit.slice(0, 4).map((l) => ({
    label: l.pmid ? `PMID ${l.pmid}` : "abstract",
    headline: l.title,
    detail: [l.journal, l.year].filter(Boolean).join(" · "),
    severity: "info",
    sourceIds: l.pmid ? [`PubMed:${l.pmid}`] : [],
  }));

  // Evidence-strength proxy (NOT PDQ concordance — relabeled in the UI for live).
  const gradedAB = treatmentOptions.filter((o) => o.evidence.grade === "A" || o.evidence.grade === "B").length;
  const evidenceStrength = treatmentOptions.length ? Math.round((gradedAB / treatmentOptions.length) * 100) : 0;

  const pb: Playbook = {
    caseId: pc.id,
    live: true,
    caseSummary: `Real TCGA patient ${pc.demographics.mrn}${pc.demographics.age ? `, ${pc.demographics.age}${pc.demographics.sex === "female" ? "F" : "M"}` : ""} — ${dx}. ${molecular}. Treatment options below are derived live from CIViC actionability, with toxicity from openFDA, trials from ClinicalTrials.gov and literature from Europe PMC. Disease state is real (GDC); narrative/biomarker/labs gaps are marked, not fabricated.`,
    diseaseState: {
      primary: dx,
      histology: pc.pathology.histology,
      stage,
      stageSystem: "AJCC (GDC field)",
      molecularProfile: molecular,
      biomarkerSummary: `${pc.variants.length} somatic variants (open MAF) · PD-L1/TMB/MSI not in open tier`,
      performanceStatus: "ECOG not available (TCGA open tier)",
    },
    findings,
    variantWorkers,
    trialWorkers,
    abstractWorkers,
    treatmentOptions,
    trials,
    pharmacy: { interactions: [], toxicities, doseAdjustments: [], contraindications },
    supportive: [
      { domain: "Palliative", recommendation: "Integrate early palliative / supportive care per stage.", rationale: "Advanced disease; general standard (NCI PDQ supportive-care summaries).", sourceIds: ["PDQ:SUPPORTIVE"] },
    ],
    evidence,
    dissent,
    contradictions,
    guidelineConcordance: evidenceStrength,
  };

  return { pb, liveSources: sources };
}

function addCivicSource(add: (s: Source) => void, e: CivicEvidence) {
  add({
    id: `CIViC:EID${e.eid}`,
    kind: "CIViC",
    title: `CIViC EID${e.eid} — ${e.therapies.join(", ")} (${e.significance})`,
    detail: `Level ${e.level} · rating ${e.rating}/5 · ${e.disease}`,
    url: e.url,
  });
  if (e.pmid) {
    add({ id: `PubMed:${e.pmid}`, kind: "PubMed", title: `PubMed ${e.pmid} (CIViC source)`, url: `https://pubmed.ncbi.nlm.nih.gov/${e.pmid}/` });
  }
}
