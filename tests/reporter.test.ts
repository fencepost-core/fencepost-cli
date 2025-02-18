import { buildSessionRecord, buildSessionSummary, renderSessionSummary } from "../src/core/reporter";
import type { BaseEvent } from "../src/types/events";
import type { SessionViolation } from "../src/types/session";

describe("reporter", () => {
  const events: BaseEvent[] = [
    {
      id: "e1",
      sessionId: "s1",
      timestamp: "2025-01-01T00:00:00.000Z",
      category: "file",
      action: "read",
      target: "src/index.ts",
      blocked: false
    },
    {
      id: "e2",
      sessionId: "s1",
      timestamp: "2025-01-01T00:00:01.000Z",
      category: "network",
      action: "connect",
      target: "example.com",
      blocked: true
    }
  ];

  const violations: SessionViolation[] = [
    {
      id: "v1",
      sessionId: "s1",
      timestamp: "2025-01-01T00:00:02.000Z",
      rule: "network.denyHosts",
      action: "connect",
      target: "example.com",
      severity: "block",
      message: "Denied"
    }
  ];

  it("builds summary counters from events", () => {
    const summary = buildSessionSummary(events, violations);
    expect(summary.filesAccessed).toBe(1);
    expect(summary.networkConnections).toBe(1);
    expect(summary.violations).toBe(1);
  });

  it("builds full session record", () => {
    const session = buildSessionRecord({
      id: "s1",
      command: "npm test",
      startedAt: "2025-01-01T00:00:00.000Z",
      endedAt: "2025-01-01T00:01:00.000Z",
      exitCode: 0,
      policyFile: ".fencepost.yml",
      containerId: "container-1",
      events,
      violations
    });

    expect(session.summary.violations).toBe(1);
    expect(session.events.length).toBe(2);
  });

  it("renders a summary table string", () => {
    const session = buildSessionRecord({
      id: "s1",
      command: "npm test",
      startedAt: "2025-01-01T00:00:00.000Z",
      endedAt: "2025-01-01T00:01:00.000Z",
      exitCode: 0,
      policyFile: ".fencepost.yml",
      containerId: "container-1",
      events,
      violations
    });

    const text = renderSessionSummary(session);
    expect(text).toContain("Session s1");
    expect(text).toContain("Violations");
  });
});
