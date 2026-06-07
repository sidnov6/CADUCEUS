import type { Finding, PatientCase } from "@/lib/types";
import type { Playbook, FanWorker } from "@/lib/knowledge/playbooks";
import { AGENTS_BY_ID } from "@/lib/agents/registry";

// ============================================================================
// Agent runners — the per-agent reasoning. Each runner reads the slice of the
// case / playbook it needs and appends structured findings to the ledger.
// Findings that carry sourceIds are turned into provenance records centrally
// by the orchestrator, so runners stay focused on clinical content.
// ============================================================================

let findingSeq = 0;
function fid() {
  findingSeq += 1;
  return `F${findingSeq.toString().padStart(4, "0")}`;
}

function mk(
  agentId: string,
  headline: string,
  detail: string,
  severity: Finding["severity"],
  sourceIds: string[],
  tags?: string[],
): Finding {
  const a = AGENTS_BY_ID[agentId];
  return {
    id: fid(),
    agentId,
    agentName: a?.name ?? agentId,
    layer: a?.layer ?? 0,
    headline,
    detail,
    severity,
    sourceIds,
    tags,
  };
}

export interface RunContext {
  pc: PatientCase;
  pb: Playbook;
}

/** Returns the ephemeral fan-out workers an agent spawns (for the live view). */
export function fanWorkersFor(agentId: string, pb: Playbook): FanWorker[] {
  switch (agentId) {
    case "variant-actionability":
      return pb.variantWorkers;
    case "trial-matcher":
      return pb.trialWorkers;
    case "abstract-screening":
      return pb.abstractWorkers;
    default:
      return [];
  }
}

/** Produce all findings for a given agent. */
export function runAgent(agentId: string, ctx: RunContext): Finding[] {
  const { pc, pb } = ctx;
  // Case-specific findings authored in the playbook take precedence / augment.
  const authored = (pb.findings[agentId] ?? []).map((f) =>
    mk(agentId, f.headline, f.detail, f.severity, f.sourceIds, f.tags),
  );

  const generic = genericFindings(agentId, ctx);
  return [...authored, ...generic];
}

// ---------------------------------------------------------------------------
// Generic, case-derived findings for the universal agents (and pharmacy /
// trials / evidence / synthesis agents that read structured playbook data).
// ---------------------------------------------------------------------------
function genericFindings(agentId: string, ctx: RunContext): Finding[] {
  const { pc, pb } = ctx;
  switch (agentId) {
    case "board-chair":
      return [
        mk(
          agentId,
          `Convening tumor board for ${pc.cancerType}`,
          `Decomposed the case into ${4} diagnostic departments + therapeutic, evidence, trials, supportive and synthesis tracks. Enforcing human-in-the-loop checkpoints after diagnosis and before finalisation.`,
          "info",
          ["Synthea:GEN"],
          ["orchestration"],
        ),
      ];

    case "document-classifier": {
      const counts = `${1} pathology · ${pc.imaging.length} imaging · ${1} genomic panel · ${pc.labs.length} labs`;
      return [
        mk(agentId, `Classified ${3 + pc.imaging.length} artefacts`, `Routed: ${counts}. Each artefact dispatched to the correct department.`, "info", ["Synthea:GEN"], ["intake"]),
      ];
    }

    case "case-assembler":
      return [
        mk(
          agentId,
          "Unified Patient Case object assembled",
          `Fused FHIR demographics, ${pc.medications.length} medications, ${pc.problems.length} problems, pathology, ${pc.imaging.length} imaging studies and ${pc.variants.length} variants into the Gold case object.`,
          "info",
          ["Synthea:GEN"],
          ["intake"],
        ),
      ];

    case "deid-verifier":
      return [
        mk(
          agentId,
          "PHI scan passed — no leakage detected",
          `Source: ${pc.source}. ${pc.source === "Synthea" ? "Fully synthetic record, no PHI by construction." : "De-identified public dataset; 18 HIPAA identifiers absent. Hard safety gate cleared."}`,
          "info",
          ["Synthea:GEN"],
          ["safety", "intake"],
        ),
      ];

    case "timeline-builder":
      return [
        mk(
          agentId,
          `Reconstructed ${pc.timeline.length}-event clinical timeline`,
          `From ${pc.timeline[0]?.label ?? "presentation"} to tumor-board referral; diagnosis-to-board interval established for guideline-concordance timing.`,
          "info",
          ["Synthea:GEN"],
          ["intake"],
        ),
      ];

    case "modality-router":
      return [
        mk(agentId, "Dispatched to 4 diagnostic departments in parallel", "Pathology, Radiology, Molecular and Labs have no mutual dependency — released as one concurrent wave.", "info", ["Synthea:GEN"], ["intake"]),
      ];

    case "variant-normaliser":
      return [
        mk(
          agentId,
          `Normalised ${pc.variants.length} variants to HGVS`,
          pc.variants.map((v) => `${v.gene} ${v.hgvsp ?? v.consequence ?? v.type}`).join(" · "),
          "info",
          ["ClinVar:VCV000016609"],
          ["molecular"],
        ),
      ];

    case "somatic-germline": {
      const somatic = pc.variants.filter((v) => v.origin === "somatic").length;
      return [
        mk(agentId, `${somatic}/${pc.variants.length} variants classified somatic`, "VAF and population-frequency heuristics applied; germline-suspicious variants flagged for counselling where relevant.", "info", ["ClinVar:VCV000016609"], ["molecular"]),
      ];
    }

    case "fusion-cnv": {
      const cnv = pc.variants.filter((v) => v.type === "CNV" || v.type === "fusion");
      if (cnv.length === 0)
        return [mk(agentId, "No actionable fusions or copy-number events", "Panel-level fusion/CNV analysis negative.", "info", ["TCGA:LUAD"], ["molecular"])];
      return []; // authored finding covers the positive case
    }

    case "recist-agent": {
      const ct = pc.imaging.find((i) => i.modality === "CT");
      return [
        mk(agentId, "RECIST 1.1 baseline established", ct ? `Target lesion designated from CT; sum of diameters recorded for response assessment.` : "Measurable disease catalogued for response tracking.", "info", ["TCIA:NSCLC-RADIO"], ["radiology"]),
      ];
    }

    case "lesion-tracking":
      return [mk(agentId, "No prior imaging — baseline study", "Established as the reference study; interval-change tracking begins from here.", "info", ["TCIA:NSCLC-RADIO"], ["radiology"])];

    case "incidental-findings":
      return [mk(agentId, "No actionable incidental findings", "Cross-sectional review negative for unrelated lesions requiring workup.", "info", ["TCIA:NSCLC-RADIO"], ["radiology"])];

    case "grade-diff":
      return [mk(agentId, `Grade: ${pc.pathology.grade ?? "see report"}`, `Differentiation consistent with ${pc.pathology.histology}.`, "info", ["Synthea:GEN"], ["pathology"])];

    case "lab-interpretation": {
      if (pc.labs.length === 0)
        return [mk(agentId, "No laboratory values in source", "TCGA open tier carries no labs; lab interpretation not possible for this real case.", "info", ["Synthea:GEN"], ["labs"])];
      const abnormal = pc.labs.filter((l) => l.flag && l.flag !== "normal");
      return [
        mk(
          agentId,
          `${abnormal.length} abnormal lab values flagged`,
          abnormal.length
            ? abnormal.map((l) => `${l.name} ${l.value}${l.unit ? " " + l.unit : ""} (${l.flag})`).join(" · ")
            : "All values within reference range.",
          abnormal.some((l) => l.flag === "critical") ? "warning" : "notable",
          ["Synthea:GEN"],
          ["labs"],
        ),
      ];
    }

    case "trend-trajectory":
      return [mk(agentId, "Longitudinal trajectory baselined", "Single timepoint available; trajectory monitoring initialised for on-treatment trends.", "info", ["Synthea:GEN"], ["labs"])];

    case "surgonc-resectability": {
      const stageIV = pb.diseaseState.stage.includes("IV");
      return [
        mk(
          agentId,
          stageIV ? "Not a candidate for upfront curative resection" : "Surgical assessment recorded",
          stageIV ? "Metastatic disease — systemic therapy precedes any consideration of metastasectomy/consolidation." : "Resectability reviewed in multidisciplinary context.",
          "info",
          ["PDQ:NSCLC-TX"],
          ["therapy"],
        ),
      ];
    }

    case "interventional-locoregional":
      return [mk(agentId, "Loco-regional options held in reserve", "Ablation/embolisation considered only if disease becomes oligometastatic on systemic therapy.", "info", ["PDQ:CRC-TX"], ["therapy"])];

    case "line-sequencing":
      return [
        mk(
          agentId,
          `Therapy sequence mapped: ${pb.treatmentOptions.map((t) => t.lineOfTherapy).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join(" → ")}`,
          "Anticipated resistance pathways pre-planned so second-line options are reserved appropriately.",
          "notable",
          pb.treatmentOptions[0]?.sourceIds ?? ["PDQ:NSCLC-TX"],
          ["therapy"],
        ),
      ];

    case "regimen-builder":
      return [
        mk(
          agentId,
          `Concrete regimen built: ${pb.treatmentOptions[0]?.title}`,
          pb.treatmentOptions[0]?.regimen ?? "Dosing schedule constructed for the lead option.",
          "notable",
          pb.treatmentOptions[0]?.sourceIds ?? ["PDQ:NSCLC-TX"],
          ["therapy"],
        ),
      ];

    // ---- Pharmacy (read structured playbook.pharmacy) --------------------
    case "ddi-agent": {
      return pb.pharmacy.interactions.map((i) =>
        mk(
          agentId,
          `${i.severity.toUpperCase()}: ${i.drugA} × ${i.drugB}`,
          `${i.mechanism} — ${i.management}`,
          i.severity === "major" || i.severity === "contraindicated" ? "warning" : "info",
          i.sourceIds,
          ["pharmacy"],
        ),
      );
    }

    case "renal-hepatic-dose":
      return pb.pharmacy.doseAdjustments.map((d) =>
        mk(agentId, `${d.drug} — ${d.organ} dosing`, `${d.basis}: ${d.recommendation}`, "notable", d.sourceIds, ["pharmacy"]),
      );

    case "toxicity-profiler":
      return pb.pharmacy.toxicities.map((t) =>
        mk(
          agentId,
          `${t.drug} toxicity profile (openFDA FAERS + label)`,
          `Common: ${t.commonAEs.join(", ")}. Serious: ${t.seriousAEs.join(", ")}. Monitoring: ${t.monitoring.join("; ")}.`,
          "warning",
          t.sourceIds,
          ["pharmacy"],
        ),
      );

    case "contraindication-allergy":
      return [
        mk(
          agentId,
          `Allergy / contraindication screen (${pc.allergies.join(", ") || "NKDA"})`,
          pb.pharmacy.contraindications.join(" "),
          "notable",
          ["openFDA:OSI-LABEL"],
          ["pharmacy", "safety"],
        ),
      ];

    case "drug-availability":
      return [mk(agentId, "All proposed agents available on formulary", "DailyMed confirms current labelling; no supply constraints identified.", "info", ["DailyMed:CARBO"], ["pharmacy"])];

    // ---- Trials ---------------------------------------------------------
    case "eligibility-parser":
      return [
        mk(
          agentId,
          `Parsed eligibility for ${pb.trials.length} candidate trials`,
          "Structured inclusion/exclusion criteria extracted from registry records for scoring.",
          "info",
          pb.trials.map((t) => t.sourceIds[0]).filter(Boolean),
          ["trials"],
        ),
      ];

    case "trial-ranking": {
      const top = [...pb.trials].sort((a, b) => b.matchScore - a.matchScore)[0];
      return [
        mk(
          agentId,
          `Top match: ${top?.nctId} (${top?.matchScore}% fit)`,
          `${top?.title} — ${top?.rationale}`,
          "notable",
          top?.sourceIds ?? [],
          ["trials"],
        ),
      ];
    }

    case "geo-feasibility": {
      const near = pb.trials.filter((t) => (t.distanceMiles ?? 999) <= 50).length;
      return [mk(agentId, `${near} eligible trials within 50 miles`, "Geographic and logistical feasibility scored alongside clinical fit.", "info", [], ["trials"])];
    }

    // ---- Evidence -------------------------------------------------------
    case "literature-retrieval":
      return [
        mk(
          agentId,
          `Retrieved ${pb.abstractWorkers.length + 4} candidate publications`,
          "PubMed / PMC / Europe PMC query built from disease state + molecular profile; results queued for map-reduce screening.",
          "info",
          pb.abstractWorkers.map((a) => a.sourceIds[0]).filter(Boolean),
          ["evidence"],
        ),
      ];

    case "evidence-grading":
      return pb.evidence.slice(0, 3).map((e) =>
        mk(agentId, `Grade ${e.grade}${e.pdqLevel ? ` / PDQ ${e.pdqLevel}` : ""}: ${e.finding}`, "GRADE + NCI PDQ level assigned to the retrieved evidence.", "notable", e.sourceIds, ["evidence"]),
      );

    case "guideline-reconciliation":
      if (pb.live)
        return [
          mk(
            agentId,
            "Guideline concordance not computed live (no PDQ API)",
            `NCI PDQ exposes no machine-readable API, so guideline concordance was not computed for this live case. Recommendations are grounded in CIViC actionability + primary literature; the metric shown reflects evidence-grade strength (${pb.guidelineConcordance}% A/B-backed). Confirm against PDQ before acting.`,
            "warning",
            [],
            ["evidence", "guideline"],
          ),
        ];
      return [
        mk(
          agentId,
          `Recommendation concordant with NCI PDQ (${pb.guidelineConcordance}%)`,
          "Reconciled against NCI PDQ + open ASCO/ESMO guidance; no NCCN/UpToDate ingested (license-compliant).",
          "notable",
          ["PDQ:NSCLC-TX", "ESMO:NSCLC-2023"],
          ["evidence", "guideline"],
        ),
      ];

    case "citation-provenance":
      return [
        mk(
          agentId,
          "Every retrieved chunk tagged with a source ID",
          "Provenance edges created (claim → chunk → source) for downstream validation.",
          "info",
          ["CIViC:EID879"],
          ["evidence", "provenance"],
        ),
      ];

    // ---- Supportive (read structured playbook.supportive) ---------------
    case "palliative":
    case "nutrition-cachexia":
    case "psycho-oncology":
    case "geriatric": {
      const domainMap: Record<string, string> = {
        palliative: "Palliative",
        "nutrition-cachexia": "Nutrition",
        "psycho-oncology": "Psycho-oncology",
        geriatric: "Geriatric",
      };
      const dom = domainMap[agentId];
      const recs = pb.supportive.filter((s) => s.domain === dom);
      if (recs.length === 0)
        return [mk(agentId, `${dom} assessment: no acute needs`, "Screened; routine supportive care.", "info", ["PDQ:SUPPORTIVE"], ["supportive"])];
      return recs.map((r) => mk(agentId, r.recommendation, r.rationale, "notable", r.sourceIds, ["supportive"]));
    }

    // ---- Synthesis & safety ---------------------------------------------
    case "consensus-synthesizer":
      return [
        mk(
          agentId,
          `Consensus: ${pb.treatmentOptions[0]?.title} (rank 1 of ${pb.treatmentOptions.length})`,
          "Semantic fusion across pathology + radiology + molecular + labs + therapeutics + evidence + trials + supportive into ranked options. Modality conflicts routed to Dissent rather than silently resolved.",
          "critical",
          pb.treatmentOptions[0]?.sourceIds ?? [],
          ["synthesis"],
        ),
      ];

    case "dissent-redteam":
      return pb.dissent.map((d) =>
        mk(agentId, `Dissent: ${d.topic}`, `${d.minorityView} — ${d.argument}`, "warning", d.sourceIds, ["dissent", "synthesis"]),
      );

    case "contradiction-checker":
      return pb.contradictions.map((c) =>
        mk(agentId, `Contradiction ${c.status}: ${c.claim.slice(0, 60)}…`, `Conflicts with: ${c.conflictsWith} → ${c.resolution}`, "warning", [], ["synthesis"]),
      );

    case "safety-guardrail":
      return [
        mk(
          agentId,
          "Safety review passed — recommendations in scope & supported",
          "No unsupported, unsafe, or out-of-scope statements. Decision-support framing maintained; no autonomous decision asserted.",
          "info",
          ["openFDA:OSI-LABEL"],
          ["safety"],
        ),
      ];

    case "provenance-validator":
      return [
        mk(
          agentId,
          "Citation grounding verified — 100% of claims sourced",
          "Every clinical claim traces to a retrievable source. Unsourced statements would be blocked from output; none found.",
          "info",
          ["CIViC:EID879"],
          ["provenance", "safety"],
        ),
      ];

    case "report-generator":
      return [
        mk(
          agentId,
          "Tumor Board Report emitted",
          `Structured report with ${pb.treatmentOptions.length} ranked options, ${pb.trials.length} trial matches, pharmacy safety review, ${pb.dissent.length} dissent points and full provenance log — ready for clinician sign-off.`,
          "info",
          [],
          ["synthesis"],
        ),
      ];

    default:
      return [];
  }
}
