import { randomUUID } from "node:crypto";
import type Docker from "dockerode";
import type { BaseEvent } from "../../types/events";

const EXEC_PATTERN = /(?:exec\(|spawn\(|\/bin\/sh\s+-lc\s+)([^\n]+)/g;

export async function collectProcessEvents(
  container: Docker.Container,
  logs: string,
  sessionId: string
): Promise<BaseEvent[]> {
  const inspect = await container.inspect();
  const events: BaseEvent[] = [];

  events.push({
    id: randomUUID(),
    sessionId,
    timestamp: new Date().toISOString(),
    category: "process",
    action: "spawn",
    target: inspect.Path ?? "unknown",
    blocked: false,
    details: {
      pid: inspect.State?.Pid,
      command: inspect.Path,
      cwd: inspect.Config?.WorkingDir
    }
  });

  const seen = new Set<string>();
  for (const match of logs.matchAll(EXEC_PATTERN)) {
    const command = match[1].trim();
    if (command.length > 0) {
      seen.add(command);
    }
  }

  for (const command of seen) {
    events.push({
      id: randomUUID(),
      sessionId,
      timestamp: new Date().toISOString(),
      category: "process",
      action: "spawn",
      target: command,
      blocked: false,
      details: {
        command,
        source: "log"
      }
    });
  }

  return events;
}
