"use client";

import clsx from "clsx";
import {
  User,
  Pill,
  AlertTriangle,
  Microscope,
  Scan,
  Dna,
  FlaskConical,
  Clock,
  ShieldCheck,
  Radio,
  Info,
} from "lucide-react";
import type { PatientCase } from "@/lib/types";

function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-1.5 rounded-md border border-white/[0.05] bg-white/[0.015] px-2.5 py-2 text-[11px] text-slate-500">
      <Info className="mt-0.5 h-3 w-3 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

function Card({ title, icon, children, className }: { title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4", className)}>
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
        <span className="text-vital-400">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

const flagColor: Record<string, string> = {
  high: "text-amber-300",
  low: "text-amber-300",
  critical: "text-rose-300",
  normal: "text-slate-400",
};

export function InputsPanel({ pc }: { pc: PatientCase }) {
  const d = pc.demographics;
  return (
    <div className="space-y-4">
      {pc.live && pc.dataNotes && pc.dataNotes.length > 0 && (
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Radio className="h-3.5 w-3.5" /> Live data · real patient (NCI GDC / TCGA)
          </div>
          <ul className="mt-2 space-y-1 text-[12px] leading-snug text-slate-300">
            {pc.dataNotes.map((n, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                {n}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-3">
      {/* Column 1 — patient context */}
      <div className="space-y-4">
        <Card title="Patient" icon={<User className="h-3.5 w-3.5" />}>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">{d.name}</span>
              <span className="mono text-[11px] text-slate-500">{d.mrn}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <Field k="Age / Sex" v={`${d.age || "—"} · ${d.sex}`} />
              <Field k="ECOG PS" v={d.ecog == null ? "N/A" : `${d.ecog}`} />
              {d.smokingStatus && <Field k="Smoking" v={d.smokingStatus} />}
              {d.ancestry && <Field k="Ancestry" v={d.ancestry} />}
            </div>
            <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-emerald-400/15 bg-emerald-400/[0.05] px-2.5 py-1.5 text-[11px] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> {pc.source} · de-identified · no PHI
            </div>
          </div>
        </Card>

        <Card title="Problem list" icon={<AlertTriangle className="h-3.5 w-3.5" />}>
          <ul className="space-y-1.5 text-[13px] text-slate-300">
            {pc.problems.map((p) => (
              <li key={p} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-vital-400" />
                {p}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Medications" icon={<Pill className="h-3.5 w-3.5" />}>
          {pc.medications.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {pc.medications.map((m) => (
                <span key={m.name} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300" title={m.indication}>
                  {m.name}
                </span>
              ))}
            </div>
          ) : (
            <EmptyNote>No medication list — not present in the TCGA open tier.</EmptyNote>
          )}
          <div className="mt-3 text-[11px] uppercase tracking-wide text-slate-500">Allergies</div>
          <div className="mt-1 text-[13px] text-amber-300/90">{pc.allergies.length ? pc.allergies.join(" · ") : "Not available"}</div>
        </Card>

        <Card title="Clinical timeline" icon={<Clock className="h-3.5 w-3.5" />}>
          <ol className="relative space-y-2.5 border-l border-white/10 pl-4">
            {pc.timeline.map((t, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-vital-400/70 ring-2 ring-ink-900" />
                <div className="text-[11px] text-slate-500 mono">{t.date}</div>
                <div className="text-[12px] text-slate-300">{t.label}</div>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      {/* Column 2 — pathology + imaging */}
      <div className="space-y-4">
        <Card title="Pathology" icon={<Microscope className="h-3.5 w-3.5" />}>
          <div className="text-[13px] text-slate-300">
            <div className="font-medium text-slate-100">{pc.pathology.diagnosis}</div>
            <div className="mt-0.5 text-[12px] text-slate-400">{pc.pathology.specimen}</div>
            {pc.pathology.grade && <div className="mt-1 text-[12px] text-slate-400">{pc.pathology.grade}</div>}
          </div>
          {pc.pathology.ihc.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {pc.pathology.ihc.map((m) => (
                <div key={m.marker} className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-1">
                  <div className="text-[10px] uppercase tracking-wide text-slate-500">{m.marker}</div>
                  <div className="text-[12px] text-slate-200">{m.result}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3"><EmptyNote>No IHC / biomarker panel — not present in the TCGA open tier.</EmptyNote></div>
          )}
          <p className="mt-3 border-l-2 border-rose-400/30 pl-3 text-[11px] italic leading-snug text-slate-400">
            {pc.pathology.reportText}
          </p>
        </Card>

        <Card title={`Imaging · ${pc.imaging.length} studies`} icon={<Scan className="h-3.5 w-3.5" />}>
          {pc.imaging.length === 0 && (
            <EmptyNote>
              No imaging — omitted for live cases (TCIA subject↔genomic linkage in the open archive is approximate, not guaranteed same-patient).
            </EmptyNote>
          )}
          <div className="space-y-3">
            {pc.imaging.map((img) => (
              <div key={img.id} className="overflow-hidden rounded-xl border border-white/[0.07] bg-ink-900/50">
                {img.imageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={img.imageUrl} alt={`${img.modality} ${img.bodyPart}`} className="h-36 w-full object-cover" />
                )}
                <div className="p-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded border border-sky-400/30 bg-sky-400/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                      {img.modality} · {img.bodyPart}
                    </span>
                    <span className="mono text-[10px] text-slate-500">{img.date}</span>
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-slate-400">{img.reportText}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Column 3 — genomics + labs */}
      <div className="space-y-4">
        <Card title="Genomics" icon={<Dna className="h-3.5 w-3.5" />}>
          <div className="space-y-2">
            {pc.variants.map((v) => (
              <div key={v.id} className="rounded-lg border border-violet-400/15 bg-violet-400/[0.04] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-violet-200">{v.gene}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-slate-300">{v.type}</span>
                </div>
                <div className="mono mt-0.5 text-[11px] text-slate-400">{v.hgvsp ?? v.consequence}</div>
                <div className="mt-1 flex flex-wrap gap-2 text-[10px] text-slate-500">
                  {v.vaf !== undefined && <span>VAF {Math.round(v.vaf * 100)}%</span>}
                  {v.origin && <span>{v.origin}</span>}
                  {v.zygosity && <span>{v.zygosity}</span>}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Biomarkers" icon={<FlaskConical className="h-3.5 w-3.5" />}>
          <div className="space-y-1.5">
            {pc.biomarkers.map((b) => (
              <div key={b.name} className="flex items-center justify-between rounded-md border border-emerald-400/10 bg-emerald-400/[0.03] px-2.5 py-1.5">
                <span className="text-[12px] text-slate-300">{b.name}</span>
                <span className="text-[12px] font-medium text-emerald-200">{b.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Laboratory" icon={<FlaskConical className="h-3.5 w-3.5" />}>
          {pc.labs.length === 0 && <EmptyNote>No laboratory values — not present in the TCGA open tier.</EmptyNote>}
          <div className="divide-y divide-white/[0.04]">
            {pc.labs.map((l) => (
              <div key={l.name} className="flex items-center justify-between py-1.5 text-[12px]">
                <span className="text-slate-400">{l.name}</span>
                <span className={clsx("mono font-medium", flagColor[l.flag ?? "normal"])}>
                  {l.value}
                  {l.unit ? ` ${l.unit}` : ""}
                  {l.flag && l.flag !== "normal" && <span className="ml-1 text-[10px] uppercase">{l.flag}</span>}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      </div>
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{k}</div>
      <div className="text-slate-200">{v}</div>
    </div>
  );
}
