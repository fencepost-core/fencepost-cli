import type { SessionStats } from "../../types/session";

export function normalizeSessionStats(input: Record<string, unknown>): SessionStats {
  const totalSessions = typeof input.totalSessions === "number" ? input.totalSessions : 0;
  const activeSessions = typeof input.activeSessions === "number" ? input.activeSessions : 0;
  const totalViolations = typeof input.totalViolations === "number" ? input.totalViolations : 0;

  const recentViolationsRaw = Array.isArray(input.recentViolations) ? input.recentViolations : [];

  const recentViolations = recentViolationsRaw
    .map((entry) => {
      if (typeof entry !== "object" || entry === null) {
        return null;
      }

      const value = entry as Record<string, unknown>;
      if (
        typeof value.sessionId !== "string" ||
        typeof value.rule !== "string" ||
        typeof value.target !== "string" ||
        typeof value.timestamp !== "string"
      ) {
        return null;
      }

      return {
        sessionId: value.sessionId,
        rule: value.rule,
        target: value.target,
        timestamp: value.timestamp
      };
    })
    .filter((entry): entry is SessionStats["recentViolations"][number] => entry !== null);

  return {
    totalSessions,
    activeSessions,
    totalViolations,
    recentViolations
  };
}

export function renderSessionStatus(stats: SessionStats): string {
  const lines: string[] = [];
  lines.push(`Active sessions: ${stats.activeSessions}`);
  lines.push(`Total sessions: ${stats.totalSessions}`);
  lines.push(`Total violations: ${stats.totalViolations}`);

  if (stats.recentViolations.length === 0) {
    lines.push("Recent violations: none");
    return lines.join("\n");
  }

  lines.push("Recent violations:");
  for (const violation of stats.recentViolations.slice(0, 5)) {
    lines.push(`- ${violation.rule} on ${violation.target} (${violation.timestamp})`);
  }

  return lines.join("\n");
}
