import { getJSON } from "@/lib/live/http";
import type { TrialMatch } from "@/lib/types";

// ============================================================================
// ClinicalTrials.gov v2 client — keyless live trial registry. Eligibility is a
// single free-text blob (no structured per-criterion data), so the per-criterion
// "met" flags are computed heuristically client-side and labeled as such.
// Verified live June 2026.
// ============================================================================

const BASE = "https://clinicaltrials.gov/api/v2/studies";

interface Study {
  protocolSection?: {
    identificationModule?: { nctId?: string; briefTitle?: string };
    statusModule?: { overallStatus?: string };
    designModule?: { phases?: string[] };
    eligibilityModule?: { eligibilityCriteria?: string };
    contactsLocationsModule?: { locations?: { facility?: string; city?: string; state?: string; country?: string }[] };
  };
}

function phaseLabel(phases?: string[]): string {
  if (!phases || phases.length === 0) return "N/A";
  return phases.map((p) => p.replace("PHASE", "Phase ")).join("/");
}

function statusLabel(s?: string): string {
  return (s ?? "UNKNOWN").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function matchTrials(condition: string, biomarker: string, limit = 5): Promise<TrialMatch[]> {
  const fields = ["NCTId", "BriefTitle", "Phase", "OverallStatus", "EligibilityCriteria", "LocationFacility", "LocationCity", "LocationState", "LocationCountry"].join("|");
  const url =
    `${BASE}?query.cond=${encodeURIComponent(condition)}` +
    `&query.term=${encodeURIComponent(biomarker)}` +
    `&filter.overallStatus=RECRUITING` +
    `&fields=${encodeURIComponent(fields)}` +
    `&pageSize=${limit}&countTotal=true`;

  const res = await getJSON<{ studies?: Study[]; totalCount?: number }>(url);
  const studies = res?.studies ?? [];
  const bioTokens = biomarker.split(/\s+/).filter((t) => t.length > 1);

  return studies.map((st, i) => {
    const p = st.protocolSection;
    const nctId = p?.identificationModule?.nctId ?? `NCT-${i}`;
    const elig = p?.eligibilityModule?.eligibilityCriteria ?? "";
    const eligLower = elig.toLowerCase();
    const loc = p?.contactsLocationsModule?.locations?.[0];

    // Heuristic eligibility scoring against the free-text blob.
    const mentionsBiomarker = bioTokens.some((t) => eligLower.includes(t.toLowerCase()));
    const mentionsCondition = condition
      .split(/\s+/)
      .some((t) => t.length > 3 && eligLower.includes(t.toLowerCase()));
    const recruiting = (p?.statusModule?.overallStatus ?? "") === "RECRUITING";

    const eligibility = [
      { criterion: `Condition matches “${condition}”`, met: mentionsCondition, note: mentionsCondition ? undefined : "not explicitly stated in criteria text" },
      { criterion: `Biomarker “${biomarker}” referenced in eligibility`, met: mentionsBiomarker, note: mentionsBiomarker ? undefined : "criterion text is a single free-text blob — verify manually" },
      { criterion: "Currently recruiting", met: recruiting },
    ];
    const metCount = eligibility.filter((e) => e.met).length;
    const matchScore = Math.min(96, 50 + metCount * 14 + (mentionsBiomarker ? 8 : 0));

    return {
      nctId,
      title: p?.identificationModule?.briefTitle ?? "(untitled study)",
      phase: phaseLabel(p?.designModule?.phases),
      matchScore,
      status: statusLabel(p?.statusModule?.overallStatus),
      rationale: `Live match from ClinicalTrials.gov for ${condition} + ${biomarker}. Eligibility is a free-text blob — per-criterion flags are heuristic and must be confirmed by a coordinator.`,
      eligibility,
      location: loc ? [loc.facility, loc.city, loc.state, loc.country].filter(Boolean).join(", ") : "See registry",
      sourceIds: [`NCT:${nctId}`],
    } satisfies TrialMatch;
  });
}
