"use client";

import clsx from "clsx";
import { Check, Loader2 } from "lucide-react";
import { LAYERS, AGENTS, agentsInLayer } from "@/lib/agents/registry";
import { DEPT_STYLE } from "@/lib/ui";
import type { AgentDef } from "@/lib/types";
import type { AgentRuntime } from "./types";

function AgentNode({ agent, rt }: { agent: AgentDef; rt: AgentRuntime }) {
  const st = DEPT_STYLE[agent.department];
  const status = rt?.status ?? "idle";
  const running = status === "running";
  const done = status === "done";
  const queued = status === "queued";

  return (
    <div
      title={`${agent.name} — ${agent.role}`}
      className={clsx(
        "group relative flex items-center gap-2 rounded-lg border px-2 py-1.5 transition-all duration-300",
        running && clsx(st.border, st.soft, "shadow-lg", st.glow, "scale-[1.02]"),
        done && "border-emerald-400/20 bg-emerald-400/[0.04]",
        queued && "border-white/10 bg-white/[0.03]",
        status === "idle" && "border-white/[0.05] bg-white/[0.012] opacity-50",
      )}
    >
      {/* status indicator */}
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        {running && (
          <>
            <span className={clsx("absolute inline-flex h-full w-full animate-ping rounded-full opacity-60", st.dot)} />
            <Loader2 className={clsx("h-3.5 w-3.5 animate-spin", st.text)} />
          </>
        )}
        {done && <Check className="h-3.5 w-3.5 text-emerald-400" />}
        {queued && <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />}
        {status === "idle" && <span className={clsx("h-1.5 w-1.5 rounded-full", st.dot, "opacity-40")} />}
      </span>

      <span
        className={clsx(
          "truncate text-[11px] font-medium leading-tight",
          running ? "text-slate-50" : done ? "text-slate-300" : "text-slate-400",
        )}
      >
        {agent.name}
      </span>

      {agent.fanOut && (
        <span className="ml-auto shrink-0 rounded bg-white/10 px-1 text-[9px] uppercase tracking-wide text-slate-300">
          fan-out
        </span>
      )}
      {done && rt.findingCount > 0 && (
        <span className="ml-auto shrink-0 rounded-full bg-emerald-400/15 px-1.5 text-[9px] font-semibold text-emerald-300 tabular-nums">
          {rt.findingCount}
        </span>
      )}
    </div>
  );
}

function deptGroups(layer: number) {
  const order: string[] = [];
  const map = new Map<string, AgentDef[]>();
  for (const a of agentsInLayer(layer)) {
    if (!map.has(a.department)) {
      map.set(a.department, []);
      order.push(a.department);
    }
    map.get(a.department)!.push(a);
  }
  return order.map((d) => ({ dept: d, agents: map.get(d)! }));
}

export function AgentBoard({ runtime }: { runtime: Record<string, AgentRuntime> }) {
  return (
    <div className="space-y-2.5">
      {LAYERS.map((layer) => {
        const groups = deptGroups(layer.index);
        const layerAgents = agentsInLayer(layer.index);
        const active = layerAgents.some((a) => runtime[a.id]?.status === "running" || runtime[a.id]?.status === "queued");
        const allDone = layerAgents.every((a) => runtime[a.id]?.status === "done");
        return (
          <div
            key={layer.index}
            className={clsx(
              "rounded-2xl border p-3 transition-colors duration-500",
              active ? "border-vital-400/25 bg-vital-400/[0.03]" : allDone ? "border-emerald-400/10 bg-emerald-400/[0.015]" : "border-white/[0.05] bg-white/[0.012]",
            )}
          >
            <div className="mb-2.5 flex items-center gap-2">
              <span
                className={clsx(
                  "flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold transition",
                  active ? "bg-vital-400/20 text-vital-200" : allDone ? "bg-emerald-400/15 text-emerald-300" : "bg-white/5 text-slate-400",
                )}
              >
                L{layer.index}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">{layer.name}</span>
              {active && (
                <span className="flex items-center gap-1 text-[10px] font-medium text-vital-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-vital-400" /> active
                </span>
              )}
              <span className="ml-auto text-[10px] text-slate-600">{layerAgents.length} agents</span>
            </div>

            <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {groups.map((g) => (
                <div key={g.dept} className="min-w-0">
                  <div className="mb-1 flex items-center gap-1.5 px-1">
                    <span className={clsx("h-1.5 w-1.5 rounded-full", DEPT_STYLE[g.dept as keyof typeof DEPT_STYLE].dot)} />
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{g.dept}</span>
                  </div>
                  <div className="space-y-1.5">
                    {g.agents.map((a) => (
                      <AgentNode key={a.id} agent={a} rt={runtime[a.id] ?? { status: "idle", findingCount: 0 }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
