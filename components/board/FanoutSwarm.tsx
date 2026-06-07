"use client";

import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import { Boxes } from "lucide-react";
import type { WorkerChip } from "./types";
import { AGENTS_BY_ID } from "@/lib/agents/registry";
import { DEPT_STYLE } from "@/lib/ui";

export function FanoutSwarm({ workers, total }: { workers: WorkerChip[]; total: number }) {
  const recent = workers.slice(-26);
  const active = recent.length > 0;
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          <Boxes className="h-3 w-3" /> Map-reduce fan-out
        </div>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-400 tabular-nums">
          {total} workers
        </span>
      </div>
      <div className="mt-3 flex min-h-[64px] flex-wrap content-start gap-1">
        <AnimatePresence initial={false}>
          {recent.map((w) => {
            const dept = AGENTS_BY_ID[w.agentId]?.department;
            const st = dept ? DEPT_STYLE[dept] : null;
            return (
              <motion.span
                key={w.id}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.25 }}
                className={clsx(
                  "mono rounded border px-1.5 py-0.5 text-[9px] leading-none",
                  st ? clsx(st.border, st.soft, st.text) : "border-white/10 bg-white/5 text-slate-400",
                )}
              >
                {w.label}
              </motion.span>
            );
          })}
        </AnimatePresence>
        {!active && (
          <span className="text-[11px] text-slate-600">
            Variant · trial · abstract workers spawn here — one per item — then the reduce step aggregates.
          </span>
        )}
      </div>
    </div>
  );
}
