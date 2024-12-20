import type { BaseEvent } from "./events";

export interface SessionSummary {
  filesAccessed: number;
  networkConnections: number;
  envAccesses: number;
  processesSpawned: number;
  violations: number;
}

export interface SessionViolation {
  id: string;
  sessionId: string;
  timestamp: string;
  rule: string;
  action: string;
  target: string;
  severity: "warn" | "block";
  message: string;
}

export interface SessionRecord {
  id: string;
  command: string;
  startedAt: string;
  endedAt?: string;
  exitCode?: number;
  policyFile?: string;
  containerId?: string;
  events: BaseEvent[];
  violations: SessionViolation[];
  summary: SessionSummary;
}

export interface SessionStats {
  totalSessions: number;
  activeSessions: number;
  totalViolations: number;
  recentViolations: Array<{
    sessionId: string;
    rule: string;
    target: string;
    timestamp: string;
  }>;
}

export interface SessionPushResponse {
  sessionId: string;
  storedEvents: number;
  storedViolations: number;
}
