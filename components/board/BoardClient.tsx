"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Activity,
  FileText,
  ShieldCheck,
  Share2,
  Layers as LayersIcon,
  Gauge,
  CheckCircle2,
} from "lucide-react";
import type { Finding, PatientCase, SessionEvent, TumorBoardReport } from "@/lib/types";
import { AGENTS, AGENTS_BY_ID } from "@/lib/agents/registry";
import { CaduceusMark } from "@/components/Logo";
import { AgentBoard } from "./AgentBoard";
import { LiveFeed } from "./LiveFeed";
import { ConcurrencyGauge } from "./ConcurrencyGauge";
import { FanoutSwarm } from "./FanoutSwarm";
import { CheckpointRail, type CheckpointState } from "./CheckpointRail";
import { InputsPanel } from "./InputsPanel";
import { ReportView } from "@/components/report/ReportView";
import { ProvenancePanel } from "@/components/report/ProvenancePanel";
import { KnowledgeGraph } from "@/components/graph/KnowledgeGraph";
import type { AgentRuntime, BoardTab, SessionPhase, WorkerChip } from "./types";

const idleRuntime = (): Record<string, AgentRuntime> =>
  Object.fromEntries(AGENTS.map((a) => [a.id, { status: "idle", findingCount: 0 }]));

export function BoardClient({ pc }: { pc: PatientCase }) {
  const [runtime, setRuntime] = useState<Record<string, AgentRuntime>>(idleRuntime);
  const [ledger, setLedger] = useState<Finding[]>([]);
  const [workers, setWorkers] = useState<WorkerChip[]>([]);
  const [fanTotal, setFanTotal] = useState(0);
  const [current, setCurrent] = useState(0);
  const [peak, setPeak] = useState(0);
  const [checkpoints, setCheckpoints] = useState<CheckpointState[]>([]);
  const [phaseLabel, setPhaseLabel] = useState<string>("");
  const [report, setReport] = useState<TumorBoardReport | null>(null);
  const [phase, setPhase] = useState<SessionPhase>("idle");
  const [tab, setTab] = useState<BoardTab>("live");
  const [elapsed, setElapsed] = useState(0);

  const esRef = useRef<EventSource | null>(null);
  const workerSeq = useRef(0);
  const startTime = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const reset = useCallback(() => {
    esRef.current?.close();
    if (timerRef.current) clearInterval(timerRef.current);
    setRuntime(idleRuntime());
    setLedger([]);
    setWorkers([]);
    setFanTotal(0);
    setCurrent(0);
    setPeak(0);
    setCheckpoints([]);
    setPhaseLabel("");
    setReport(null);
    setElapsed(0);
  }, []);

  const start = useCallback(() => {
    reset();
    setPhase("running");
    setTab("live");
    startTime.current = Date.now();
    timerRef.current = setInterval(() => setElapsed(Date.now() - startTime.current), 100);

    const es = new EventSource(`/api/session?case=${pc.id}&speed=1.15`);
    esRef.current = es;

    es.onmessage = (e) => {
      let ev: SessionEvent;
      try {
        ev = JSON.parse(e.data);
      } catch {
        return;
      }
      handleEvent(ev);
    };
    es.addEventListener("end", () => es.close());
    es.onerror = () => {
      es.close();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [pc.id, reset]);

  const handleEvent = useCallback((ev: SessionEvent) => {
    switch (ev.type) {
      case "phase":
        setPhaseLabel(ev.label);
        break;
      case "agent.queued":
        setRuntime((r) => ({ ...r, [ev.agentId]: { ...r[ev.agentId], status: "queued" } }));
        break;
      case "agent.start":
        setRuntime((r) => ({ ...r, [ev.agentId]: { ...r[ev.agentId], status: "running" } }));
        setCurrent((c) => {
          const n = c + 1;
          setPeak((p) => Math.max(p, n));
          return n;
        });
        break;
      case "agent.spawn":
        workerSeq.current += 1;
        setWorkers((w) => [...w.slice(-60), { id: workerSeq.current, agentId: ev.agentId, label: ev.worker }]);
        break;
      case "agent.finding":
        setLedger((l) => [...l, ev.finding]);
        break;
      case "agent.done":
        setRuntime((r) => ({
          ...r,
          [ev.agentId]: { ...r[ev.agentId], status: "done", findingCount: ev.findingCount },
        }));
        setCurrent((c) => Math.max(0, c - 1));
        if (AGENTS_BY_ID[ev.agentId]?.fanOut) setFanTotal((t) => t + ev.findingCount);
        break;
      case "checkpoint":
        setCheckpoints((c) => [...c.filter((x) => x.id !== ev.id), { id: ev.id, label: ev.label, detail: ev.detail }]);
        break;
      case "metric":
        setPeak((p) => Math.max(p, ev.peakConcurrency));
        break;
      case "session.complete":
        setReport(ev.report);
        setPhase("complete");
        setCurrent(0);
        if (timerRef.current) clearInterval(timerRef.current);
        setTimeout(() => setTab("report"), 1100);
        break;
    }
  }, []);

  // Auto-run on mount.
  useEffect(() => {
    start();
    return () => {
      esRef.current?.close();
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pc.id]);

  const doneCount = Object.values(runtime).filter((r) => r.status === "done").length;
  const ready = !!report;

  const TABS: { id: BoardTab; label: string; icon: React.ReactNode; gated?: boolean }[] = [
    { id: "live", label: "Live session", icon: <Activity className="h-4 w-4" /> },
    { id: "inputs", label: "Case inputs", icon: <LayersIcon className="h-4 w-4" /> },
    { id: "report", label: "Report", icon: <FileText className="h-4 w-4" />, gated: true },
    { id: "provenance", label: "Provenance", icon: <ShieldCheck className="h-4 w-4" />, gated: true },
    { id: "graph", label: "Knowledge graph", icon: <Share2 className="h-4 w-4" />, gated: true },
  ];

  return (
    <div className="relative z-10 min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-900/70 backdrop-blur-xl">
        <div className="mx-auto max-w-[1400px] px-5 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition hover:text-slate-100">
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <CaduceusMark className="h-8 w-8" animated={phase === "running"} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="mono text-[11px] text-slate-500">{pc.id}</span>
                  <StatusPill phase={phase} />
                  {pc.live && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> LIVE · real TCGA patient
                    </span>
                  )}
                </div>
                <div className="truncate text-sm font-semibold text-slate-100">{pc.cancerType}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400 sm:flex">
                <Gauge className="h-3.5 w-3.5 text-vital-400" />
                <span className="tabular-nums">{(elapsed / 1000).toFixed(1)}s</span>
              </div>
              <button
                onClick={start}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08]"
              >
                {phase === "idle" ? <Play className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
                {phase === "idle" ? "Convene" : "Re-run"}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-3 flex items-center gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const disabled = t.gated && !ready;
              return (
                <button
                  key={t.id}
                  disabled={disabled}
                  onClick={() => setTab(t.id)}
                  className={clsx(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                    tab === t.id ? "bg-vital-400/15 text-vital-200" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
                    disabled && "cursor-not-allowed opacity-30 hover:bg-transparent hover:text-slate-400",
                  )}
                >
                  {t.icon}
                  {t.label}
                  {t.id === "report" && ready && tab !== "report" && (
                    <span className="ml-0.5 h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 py-6">
        {tab === "live" && (
          <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
            <div>
              {phaseLabel && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-vital-400/15 bg-vital-400/[0.04] px-4 py-2.5 text-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-vital-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-vital-400" />
                  </span>
                  <span className="text-slate-400">Now executing:</span>
                  <span className="font-medium text-slate-100">{phaseLabel}</span>
                  {phase === "complete" && (
                    <span className="ml-auto inline-flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" /> Board session complete
                    </span>
                  )}
                </div>
              )}
              <AgentBoard runtime={runtime} />
            </div>

            <div className="space-y-4 xl:sticky xl:top-[124px] xl:self-start">
              <ConcurrencyGauge current={current} peak={peak} done={doneCount} total={AGENTS.length} />
              <FanoutSwarm workers={workers} total={fanTotal} />
              <CheckpointRail checkpoints={checkpoints} />
              <div className="h-[360px] rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <LiveFeed findings={ledger} />
              </div>
            </div>
          </div>
        )}

        {tab === "inputs" && <InputsPanel pc={pc} />}
        {tab === "report" && (report ? <ReportView report={report} /> : <NotReady />)}
        {tab === "provenance" && (report ? <ProvenancePanel report={report} /> : <NotReady />)}
        {tab === "graph" && (report ? <KnowledgeGraph pc={pc} report={report} /> : <NotReady />)}
      </main>
    </div>
  );
}

function StatusPill({ phase }: { phase: SessionPhase }) {
  const map = {
    idle: { label: "Idle", cls: "border-slate-500/30 bg-slate-500/10 text-slate-400" },
    running: { label: "Deliberating", cls: "border-vital-400/30 bg-vital-400/10 text-vital-300" },
    complete: { label: "Complete", cls: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" },
  }[phase];
  return (
    <span className={clsx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium", map.cls)}>
      {phase === "running" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {map.label}
    </span>
  );
}

function NotReady() {
  return (
    <div className="flex h-80 flex-col items-center justify-center text-center">
      <CaduceusMark className="h-12 w-12 opacity-40" />
      <p className="mt-4 text-sm text-slate-500">The board is still deliberating — this view unlocks when the report is ready.</p>
    </div>
  );
}
