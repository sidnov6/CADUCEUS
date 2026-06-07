"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { UserCheck, CheckCircle2, Circle } from "lucide-react";

export interface CheckpointState {
  id: string;
  label: string;
  detail: string;
}

export function CheckpointRail({
  checkpoints,
}: {
  checkpoints: CheckpointState[];
}) {
  const reached = new Set(checkpoints.map((c) => c.id));
  const all = [
    { id: "cp1", label: "Checkpoint 1 — Confirm disease state", hint: "Clinician confirms diagnosis before therapeutics proceed." },
    { id: "cp2", label: "Checkpoint 2 — Pre-finalisation sign-off", hint: "Citation Validator passed · Dissent recorded · Safety cleared." },
  ];
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="mb-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        <UserCheck className="h-3 w-3" /> Human-in-the-loop checkpoints
      </div>
      <div className="space-y-2.5">
        {all.map((cp) => {
          const hit = reached.has(cp.id);
          const detail = checkpoints.find((c) => c.id === cp.id)?.detail ?? cp.hint;
          return (
            <motion.div
              key={cp.id}
              animate={hit ? { scale: [1, 1.015, 1] } : {}}
              transition={{ duration: 0.4 }}
              className={clsx(
                "rounded-xl border p-3 transition-colors duration-500",
                hit ? "border-emerald-400/30 bg-emerald-400/[0.06]" : "border-white/[0.06] bg-white/[0.015]",
              )}
            >
              <div className="flex items-start gap-2">
                {hit ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                )}
                <div>
                  <div className={clsx("text-xs font-semibold", hit ? "text-emerald-200" : "text-slate-400")}>
                    {cp.label}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{detail}</div>
                  {hit && (
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                      auto-confirmed (demo) · pauses for sign-off in deployment
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
