import { randomUUID } from "node:crypto";
import type Docker from "dockerode";
import type { BaseEvent } from "../../types/events";

interface ContainerChange {
  Path: string;
  Kind: number;
}

function toAction(kind: number): "write" | "delete" | "read" {
  if (kind === 2) {
    return "delete";
  }

  if (kind === 1) {
    return "write";
  }

  return "read";
}

export async function collectFileEvents(
  container: Docker.Container,
  sessionId: string
): Promise<BaseEvent[]> {
  const rawChanges = (await container.changes()) as unknown;
  const changes = Array.isArray(rawChanges) ? (rawChanges as ContainerChange[]) : [];

  return changes.map((change) => ({
    id: randomUUID(),
    sessionId,
    timestamp: new Date().toISOString(),
    category: "file",
    action: toAction(change.Kind),
    target: change.Path,
    blocked: false,
    details: {
      containerPath: change.Path,
      mode: String(change.Kind)
    }
  }));
}
