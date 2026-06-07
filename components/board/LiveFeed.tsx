"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import type { Finding } from "@/lib/types";
import { AGENTS_BY_ID } from "@/lib/agents/registry";
import { DEPT_STYLE, SEVERITY_STYLE } from "@/lib/ui";

export function LiveFeed({ findings }: { findings: Finding[] }) {
  const ref = useRef<HTMLDivElement>(null);
  // newest first
  const items = [...findings].slice(-60).reverse();

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [findings.length]);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Findings ledger</span>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400 tabular-nums">
          {findings.length}
        </span>
      </div>
      <div ref={ref} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {items.map((f) => {
            const dept = AGENTS_BY_ID[f.agentId]?.department;
            const st = dept ? DEPT_STYLE[dept] : null;
            const sev = SEVERITY_STYLE[f.severity];
            return (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-lg border border-white/[0.05] bg-white/[0.02] p-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className={clsx("h-1.5 w-1.5 shrink-0 rounded-full", sev.dot)} />
                  <span className={clsx("truncate text-[10px] font-semibold uppercase tracking-wide", st?.text ?? "text-slate-400")}>
                    {f.agentName}
                  </span>
                  {f.sourceIds.length > 0 && (
                    <span className="ml-auto shrink-0 rounded bg-white/5 px-1.5 text-[9px] text-slate-500">
                      {f.sourceIds.length} src
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[12px] font-medium leading-snug text-slate-200">{f.headline}</div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {items.length === 0 && (
          <div className="flex h-full items-center justify-center text-center text-xs text-slate-600">
            Findings will stream here as the board deliberates…
          </div>
        )}
      </div>
    </div>
  );
}
