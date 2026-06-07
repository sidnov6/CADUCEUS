"use client";

import clsx from "clsx";
import {
  Stethoscope,
  Pill,
  FlaskConical,
  HeartPulse,
  Swords,
  ShieldAlert,
  BookOpen,
  CircleCheck,
  CircleX,
  MapPin,
  Target,
  TrendingUp,
  Radio,
} from "lucide-react";
import type { TumorBoardReport } from "@/lib/types";
import { GRADE_STYLE, INTERACTION_STYLE } from "@/lib/ui";
import { CitationRow } from "@/components/CitationChip";
import { SectionTitle } from "@/components/ui/primitives";

export function ReportView({ report }: { report: TumorBoardReport }) {
  const s = report.sources;
  const m = report.metrics;
  return (
    <div className="mx-auto max-w-5xl space-y-10 pb-10">
      {/* Header */}
      <div className="rounded-2xl border border-vital-400/15 bg-gradient-to-br from-vital-500/[0.06] to-transparent p-6">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-vital-300">
          <Stethoscope className="h-4 w-4" /> Tumor Board Report
          {report.live && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-emerald-300">
              <Radio className="h-3 w-3" /> live data
            </span>
          )}
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-200">{report.caseSummary}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <Metric label="Citation grounding" value={`${m.citationGroundingRate}%`} good />
          {report.live ? (
            <Metric label="Evidence A/B-backed" value={`${m.guidelineConcordance}%`} good />
          ) : (
            <Metric label="Guideline concordance" value={`${m.guidelineConcordance}%`} good />
          )}
          <Metric label="Agents" value={`${m.totalAgents}`} />
          <Metric label="Peak concurrency" value={`${m.peakConcurrency}`} />
          <Metric label="Fan-out workers" value={`${m.fanOutWorkers}`} />
          <Metric label="Contradictions" value={`${m.contradictionsFound}`} warn={m.contradictionsFound > 0} />
        </div>
        {report.live && report.dataNotes && report.dataNotes.length > 0 && (
          <div className="mt-4 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.04] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-300">Live data provenance & honest gaps</div>
            <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-slate-400">
              {report.dataNotes.map((n, i) => (
                <li key={i} className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />{n}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Disease state */}
      <section>
        <SectionTitle eyebrow="Synthesis" title="Disease state" desc="Multimodal fusion at the semantic level — pathology + radiology + molecular + labs." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <DS label="Primary" value={report.diseaseState.primary} />
          <DS label="Histology" value={report.diseaseState.histology} />
          <DS label="Stage" value={report.diseaseState.stage} sub={report.diseaseState.stageSystem} accent />
          <DS label="Molecular profile" value={report.diseaseState.molecularProfile} accent />
          <DS label="Biomarkers" value={report.diseaseState.biomarkerSummary} />
          <DS label="Performance status" value={report.diseaseState.performanceStatus} />
        </div>
      </section>

      {/* Treatment options */}
      <section>
        <SectionTitle eyebrow="Recommendation" title="Ranked treatment options" desc="Each option carries an explicit evidence grade and inline, retrievable citations." />
        <div className="space-y-3">
          {report.treatmentOptions.map((t) => {
            const g = GRADE_STYLE[t.evidence.grade];
            return (
              <div key={t.rank} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-vital-500 to-vital-400 text-sm font-bold text-ink-900">
                      {t.rank}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-slate-100">{t.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 capitalize text-slate-300">{t.intent}</span>
                        <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-slate-300">{t.lineOfTherapy}</span>
                        {t.targets && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-violet-400/20 bg-violet-400/10 px-1.5 py-0.5 text-violet-200">
                            <Target className="h-3 w-3" /> {t.targets}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className={clsx("rounded-lg border px-2.5 py-1 text-xs font-semibold", g.cls)}>
                    {g.label}{t.evidence.pdqLevel ? ` · PDQ ${t.evidence.pdqLevel}` : ""}
                  </span>
                </div>
                <div className="mt-3 rounded-lg border border-white/[0.05] bg-ink-900/40 p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Regimen</div>
                  <div className="mt-0.5 text-[13px] text-slate-200">{t.regimen}</div>
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-slate-300">{t.rationale}</p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wide text-slate-500">Sources</span>
                  <CitationRow ids={t.sourceIds} sources={s} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trials */}
      <section>
        <SectionTitle eyebrow="Trials" title="Matched clinical trials" desc="Per-trial eligibility scored against the case; ranked by clinical fit and feasibility." />
        <div className="space-y-3">
          {report.trials.map((tr) => (
            <div key={tr.nctId} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="mono text-xs text-cyan-300">{tr.nctId}</span>
                    <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">{tr.phase}</span>
                    <span className="rounded border border-emerald-400/20 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] text-emerald-300">{tr.status}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-slate-100">{tr.title}</h3>
                </div>
                <MatchDial score={tr.matchScore} />
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-slate-400">{tr.rationale}</p>
              <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {tr.eligibility.map((e, i) => (
                  <div key={i} className="flex items-start gap-2 text-[12px]">
                    {e.met ? (
                      <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <CircleX className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    )}
                    <span className={e.met ? "text-slate-300" : "text-slate-500"}>
                      {e.criterion}
                      {e.note && <span className="text-slate-600"> — {e.note}</span>}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin className="h-3 w-3" /> {tr.location}{tr.distanceMiles ? ` · ${tr.distanceMiles} mi` : ""}
                </span>
                <CitationRow ids={tr.sourceIds} sources={s} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pharmacy */}
      <section>
        <SectionTitle eyebrow="Pharmacy" title="Pharmacy safety review" desc="Interactions, dose adjustments, toxicity profile and contraindications." />
        <div className="space-y-3">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Pill className="h-4 w-4 text-orange-400" /> Drug–drug interactions</h4>
            <div className="mt-3 space-y-2">
              {report.pharmacy.interactions.map((it, i) => (
                <div key={i} className="rounded-lg border border-white/[0.05] bg-ink-900/40 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={clsx("rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase", INTERACTION_STYLE[it.severity])}>{it.severity}</span>
                    <span className="text-[13px] font-medium text-slate-200">{it.drugA} <span className="text-slate-500">×</span> {it.drugB}</span>
                    <span className="ml-auto"><CitationRow ids={it.sourceIds} sources={s} /></span>
                  </div>
                  <p className="mt-1.5 text-[12px] text-slate-400"><span className="text-slate-300">Mechanism:</span> {it.mechanism}</p>
                  <p className="mt-1 text-[12px] text-slate-400"><span className="text-slate-300">Management:</span> {it.management}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200"><ShieldAlert className="h-4 w-4 text-amber-400" /> Toxicity profile</h4>
              <div className="mt-3 space-y-3">
                {report.pharmacy.toxicities.map((tx, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-medium text-slate-200">{tx.drug}</span>
                      <CitationRow ids={tx.sourceIds} sources={s} />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400"><span className="text-slate-500">Common:</span> {tx.commonAEs.join(", ")}</div>
                    <div className="mt-0.5 text-[11px] text-rose-300/80"><span className="text-slate-500">Serious:</span> {tx.seriousAEs.join(", ")}</div>
                    <div className="mt-0.5 text-[11px] text-vital-300/80"><span className="text-slate-500">Monitoring:</span> {tx.monitoring.join("; ")}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <h4 className="text-sm font-semibold text-slate-200">Dose adjustments</h4>
                <div className="mt-3 space-y-2">
                  {report.pharmacy.doseAdjustments.map((da, i) => (
                    <div key={i} className="text-[12px]">
                      <div className="font-medium text-slate-200">{da.drug} <span className="text-slate-500">· {da.organ}</span></div>
                      <div className="text-slate-400">{da.basis} → {da.recommendation}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <h4 className="text-sm font-semibold text-slate-200">Contraindications & allergy</h4>
                <ul className="mt-2 space-y-1.5 text-[12px] text-slate-400">
                  {report.pharmacy.contraindications.map((c, i) => (
                    <li key={i} className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supportive */}
      <section>
        <SectionTitle eyebrow="Supportive & holistic" title="Supportive care recommendations" />
        <div className="grid gap-3 sm:grid-cols-2">
          {report.supportive.map((sc, i) => (
            <div key={i} className="rounded-2xl border border-teal-400/12 bg-teal-400/[0.03] p-4">
              <div className="flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-teal-400" />
                <span className="text-xs font-semibold uppercase tracking-wide text-teal-300">{sc.domain}</span>
                <span className="ml-auto"><CitationRow ids={sc.sourceIds} sources={s} /></span>
              </div>
              <p className="mt-2 text-[13px] text-slate-200">{sc.recommendation}</p>
              <p className="mt-1 text-[11px] text-slate-500">{sc.rationale}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Evidence */}
      <section>
        <SectionTitle eyebrow="Evidence" title="Graded evidence summary" desc="GRADE / NCI PDQ levels assigned by the Evidence Grading agent." />
        <div className="overflow-hidden rounded-2xl border border-white/[0.07]">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Grade</th>
                <th className="px-4 py-2.5 font-medium">Finding</th>
                <th className="px-4 py-2.5 font-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {report.evidence.map((e, i) => (
                <tr key={i} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <span className={clsx("rounded border px-1.5 py-0.5 text-[10px] font-semibold", GRADE_STYLE[e.grade].cls)}>
                      {e.grade}{e.pdqLevel ? `/${e.pdqLevel}` : ""}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{e.finding}</td>
                  <td className="px-4 py-3"><CitationRow ids={e.sourceIds} sources={s} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dissent */}
      <section>
        <SectionTitle eyebrow="Adversarial" title="Documented dissent" desc="The Red-Team agent argues against the consensus before any human sees it." />
        <div className="space-y-3">
          {report.dissent.map((d, i) => (
            <div key={i} className="rounded-2xl border border-rose-400/15 bg-rose-400/[0.04] p-5">
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-rose-400" />
                <span className="text-sm font-semibold text-rose-200">{d.topic}</span>
                <span className="ml-auto text-[10px] uppercase tracking-wide text-slate-500">{d.raisedBy}</span>
              </div>
              <p className="mt-2 text-[13px] font-medium text-slate-200">{d.minorityView}</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">{d.argument}</p>
              <div className="mt-2"><CitationRow ids={d.sourceIds} sources={s} /></div>
            </div>
          ))}
        </div>
      </section>

      {/* Contradictions */}
      {report.contradictions.length > 0 && (
        <section>
          <SectionTitle eyebrow="Hallucination check" title="Contradictions caught & resolved" desc="Every claim cross-checked against its cited source." />
          <div className="space-y-2">
            {report.contradictions.map((c, i) => (
              <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
                  <span className="rounded border border-emerald-400/20 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-medium uppercase text-emerald-300">{c.status}</span>
                </div>
                <p className="mt-1.5 text-[12px] text-slate-300"><span className="text-slate-500">Claim:</span> {c.claim}</p>
                <p className="mt-0.5 text-[12px] text-slate-400"><span className="text-slate-500">Conflict:</span> {c.conflictsWith}</p>
                <p className="mt-0.5 text-[12px] text-emerald-300/80"><span className="text-slate-500">Resolution:</span> {c.resolution}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Safety statement */}
      <section>
        <div className="rounded-2xl border border-caduceus-400/15 bg-caduceus-400/[0.04] p-6">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-caduceus-300">
            <BookOpen className="h-4 w-4" /> Safety & governance
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-slate-300">{report.safetyStatement}</p>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, good, warn }: { label: string; value: string; good?: boolean; warn?: boolean }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-ink-900/40 p-3 text-center">
      <div className={clsx("text-xl font-semibold tabular-nums", good ? "text-emerald-300" : warn ? "text-amber-300" : "text-slate-100")}>{value}</div>
      <div className="mt-0.5 text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  );
}

function DS({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={clsx("rounded-xl border p-4", accent ? "border-vital-400/20 bg-vital-400/[0.04]" : "border-white/[0.06] bg-white/[0.02]")}>
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className={clsx("mt-1 text-[13px] font-medium", accent ? "text-vital-200" : "text-slate-200")}>{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-slate-500">{sub}</div>}
    </div>
  );
}

function MatchDial({ score }: { score: number }) {
  const color = score >= 75 ? "text-emerald-300" : score >= 50 ? "text-amber-300" : "text-slate-400";
  const ring = score >= 75 ? "#34d399" : score >= 50 ? "#fbbf24" : "#64748b";
  const circ = 2 * Math.PI * 18;
  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
        <circle cx="22" cy="22" r="18" fill="none" stroke={ring} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(score / 100) * circ} ${circ}`} />
      </svg>
      <div className={clsx("absolute text-xs font-bold tabular-nums", color)}>{score}</div>
    </div>
  );
}
