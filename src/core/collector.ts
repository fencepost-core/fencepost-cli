import { randomUUID } from "node:crypto";
import type Docker from "dockerode";
import type { BaseEvent } from "../types/events";
import type { SandboxPolicy } from "../types/policy";
import type { SessionViolation } from "../types/session";
import { evaluatePolicy } from "./evaluator";
import { collectEnvEventsFromLogs } from "./collectors/env";
import { collectFileEvents } from "./collectors/file";
import { collectNetworkEventsFromLogs } from "./collectors/network";
import { collectProcessEvents } from "./collectors/process";

export interface CollectionResult {
  events: BaseEvent[];
  violations: SessionViolation[];
}

function applyPolicy(
  events: BaseEvent[],
  policy: SandboxPolicy
): { events: BaseEvent[]; violations: SessionViolation[] } {
  const violations: SessionViolation[] = [];
  const evaluatedEvents: BaseEvent[] = [];

  for (const event of events) {
    const evaluation = evaluatePolicy(event, policy);
    const updatedEvent: BaseEvent = {
      ...event,
      blocked: evaluation.blocked
    };

    evaluatedEvents.push(updatedEvent);

    if (evaluation.violation) {
      violations.push({
        id: randomUUID(),
        sessionId: event.sessionId,
        timestamp: new Date().toISOString(),
        rule: evaluation.violation.rule,
        action: evaluation.violation.action,
        target: evaluation.violation.target,
        severity: evaluation.violation.severity,
        message: evaluation.violation.message
      });
    }
  }

  return { events: evaluatedEvents, violations };
}

export async function collectEvents(
  container: Docker.Container,
  logs: string,
  sessionId: string,
  policy: SandboxPolicy
): Promise<CollectionResult> {
  const fileEvents = await collectFileEvents(container, sessionId);
  const networkEvents = collectNetworkEventsFromLogs(logs, sessionId);
  const envEvents = collectEnvEventsFromLogs(logs, sessionId);
  const processEvents = await collectProcessEvents(container, logs, sessionId);

  const combined = [...fileEvents, ...networkEvents, ...envEvents, ...processEvents].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );

  return applyPolicy(combined, policy);
}
