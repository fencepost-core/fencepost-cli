import type { ApiClient } from "../api/client";
import { pushSession } from "../api/push";
import { renderSummaryTable } from "../output/table";
import type { BaseEvent } from "../types/events";
import type { SessionRecord, SessionSummary, SessionViolation } from "../types/session";

export function buildSessionSummary(events: BaseEvent[], violations: SessionViolation[]): SessionSummary {
  return {
    filesAccessed: events.filter((event) => event.category === "file").length,
    networkConnections: events.filter((event) => event.category === "network").length,
    envAccesses: events.filter((event) => event.category === "env").length,
    processesSpawned: events.filter((event) => event.category === "process").length,
    violations: violations.length
  };
}

export function buildSessionRecord(input: {
  id: string;
  command: string;
  startedAt: string;
  endedAt: string;
  exitCode: number;
  policyFile: string;
  containerId: string;
  events: BaseEvent[];
  violations: SessionViolation[];
}): SessionRecord {
  const summary = buildSessionSummary(input.events, input.violations);

  return {
    id: input.id,
    command: input.command,
    startedAt: input.startedAt,
    endedAt: input.endedAt,
    exitCode: input.exitCode,
    policyFile: input.policyFile,
    containerId: input.containerId,
    events: input.events,
    violations: input.violations,
    summary
  };
}

export async function pushSessionRecord(client: ApiClient, session: SessionRecord): Promise<boolean> {
  const payload = {
    session: {
      id: session.id,
      command: session.command,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      exitCode: session.exitCode,
      policyFile: session.policyFile,
      containerId: session.containerId,
      summary: session.summary
    },
    events: session.events
  };

  const result = await pushSession(client, payload);
  return result !== null;
}

export function renderSessionSummary(session: SessionRecord): string {
  const header = `Session ${session.id}\nCommand: ${session.command}\nExit Code: ${session.exitCode}`;
  const summaryTable = renderSummaryTable(session.summary);
  const violationLine =
    session.violations.length === 0
      ? "No policy violations were detected."
      : `${session.violations.length} policy violation(s) detected.`;

  return `${header}\n${summaryTable}\n${violationLine}`;
}
