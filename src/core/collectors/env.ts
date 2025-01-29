import { randomUUID } from "node:crypto";
import type { BaseEvent } from "../../types/events";

const ENV_PATTERN = /(?:ENV\[|getenv\(|export\s+)([A-Z0-9_]+)/g;

export function collectEnvEventsFromLogs(logs: string, sessionId: string): BaseEvent[] {
  const seen = new Set<string>();
  for (const match of logs.matchAll(ENV_PATTERN)) {
    seen.add(match[1]);
  }

  return Array.from(seen).map((variable) => ({
    id: randomUUID(),
    sessionId,
    timestamp: new Date().toISOString(),
    category: "env",
    action: "access",
    target: variable,
    blocked: false,
    details: {
      variable,
      source: "runtime"
    }
  }));
}
