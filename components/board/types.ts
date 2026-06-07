import type { AgentStatus } from "@/lib/types";

// Per-agent runtime state held by the BoardClient and rendered by the board.
export interface AgentRuntime {
  status: AgentStatus;
  findingCount: number;
  concurrentAtStart?: number;
}

export interface WorkerChip {
  id: number;
  agentId: string;
  label: string;
}

export type BoardTab = "live" | "inputs" | "report" | "provenance" | "graph";
export type SessionPhase = "idle" | "running" | "complete";
