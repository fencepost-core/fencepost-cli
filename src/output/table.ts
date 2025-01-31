import type { SessionSummary } from "../types/session";

function pad(value: string, width: number): string {
  if (value.length >= width) {
    return value;
  }

  return value + " ".repeat(width - value.length);
}

export function renderSummaryTable(summary: SessionSummary): string {
  const rows: Array<[string, string]> = [
    ["Files Accessed", String(summary.filesAccessed)],
    ["Network Connections", String(summary.networkConnections)],
    ["Environment Accesses", String(summary.envAccesses)],
    ["Processes Spawned", String(summary.processesSpawned)],
    ["Violations", String(summary.violations)]
  ];

  const keyWidth = Math.max(...rows.map((row) => row[0].length)) + 2;
  const valueWidth = Math.max(...rows.map((row) => row[1].length)) + 2;

  const border = `+${"-".repeat(keyWidth + 2)}+${"-".repeat(valueWidth + 2)}+`;
  const content = rows
    .map((row) => `| ${pad(row[0], keyWidth)} | ${pad(row[1], valueWidth)} |`)
    .join("\n");

  return `${border}\n${content}\n${border}`;
}
