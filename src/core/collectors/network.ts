import { randomUUID } from "node:crypto";
import type { BaseEvent } from "../../types/events";

const URL_REGEX = /(https?:\/\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]+)/g;
const HOST_PORT_REGEX = /([A-Za-z0-9.-]+):(\d{2,5})/g;

function toUniqueTargets(logs: string): string[] {
  const result = new Set<string>();

  const urlMatches = logs.match(URL_REGEX);
  if (urlMatches) {
    for (const value of urlMatches) {
      result.add(value);
    }
  }

  const hostPortMatches = logs.matchAll(HOST_PORT_REGEX);
  for (const value of hostPortMatches) {
    result.add(`${value[1]}:${value[2]}`);
  }

  return Array.from(result);
}

export function collectNetworkEventsFromLogs(logs: string, sessionId: string): BaseEvent[] {
  const targets = toUniqueTargets(logs);

  return targets.map((target) => ({
    id: randomUUID(),
    sessionId,
    timestamp: new Date().toISOString(),
    category: "network",
    action: "connect",
    target,
    blocked: false,
    details: {
      host: target
    }
  }));
}
