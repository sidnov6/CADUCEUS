"use client";

import clsx from "clsx";
import { Cpu, Zap } from "lucide-react";

export function ConcurrencyGauge({
  current,
  peak,
  done,
  total,
}: {
  current: number;
  peak: number;
  done: number;
  total: number;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  const barTarget = Math.max(peak, 40);
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            <Cpu className="h-3 w-3" /> Concurrent agents
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={clsx(
                "text-4xl font-semibold tabular-nums transition-colors",
                current > 0 ? "text-vital-300" : "text-slate-500",
              )}
            >
              {current}
            </span>
            <span className="text-xs text-slate-500">running now</span>
          </div>
        </div>
        <div className="rounded-lg border border-caduceus-400/20 bg-caduceus-400/10 px-2.5 py-1.5 text-right">
          <div className="flex items-center justify-end gap-1 text-[10px] font-medium text-caduceus-300">
            <Zap className="h-3 w-3" /> peak
          </div>
          <div className="text-lg font-semibold text-caduceus-200 tabular-nums">{peak}</div>
        </div>
      </div>

      {/* live concurrency bar */}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-vital-500 to-vital-300 transition-all duration-500"
          style={{ width: `${Math.min(100, (current / barTarget) * 100)}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
        <span>
          {done}/{total} agents complete
        </span>
        <span className="tabular-nums">{pct}%</span>
      </div>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-emerald-400/70 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
