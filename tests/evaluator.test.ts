import { evaluatePolicy } from "../src/core/evaluator";
import type { BaseEvent } from "../src/types/events";
import { DEFAULT_GENERAL_POLICY } from "../src/core/defaults";

describe("policy evaluator", () => {
  const sessionId = "session-1";

  function createEvent(category: BaseEvent["category"], action: BaseEvent["action"], target: string): BaseEvent {
    return {
      id: "event-1",
      sessionId,
      timestamp: new Date().toISOString(),
      category,
      action,
      target,
      blocked: false
    };
  }

  it("allows file reads in the allow list", () => {
    const policy = {
      ...DEFAULT_GENERAL_POLICY,
      files: {
        ...DEFAULT_GENERAL_POLICY.files,
        readAllow: ["./src/**"],
        readDeny: []
      }
    };

    const result = evaluatePolicy(createEvent("file", "read", "./src/index.ts"), policy);
    expect(result.allowed).toBe(true);
    expect(result.violation).toBeUndefined();
  });

  it("blocks denied environment access", () => {
    const policy = {
      ...DEFAULT_GENERAL_POLICY,
      mode: "block" as const,
      env: {
        ...DEFAULT_GENERAL_POLICY.env,
        denyPatterns: ["SECRET_*"]
      }
    };

    const result = evaluatePolicy(createEvent("env", "access", "SECRET_API_KEY"), policy);
    expect(result.allowed).toBe(false);
    expect(result.blocked).toBe(true);
    expect(result.violation?.rule).toBe("env.denyPatterns");
  });

  it("warns when network is restricted and target is outside allowHosts", () => {
    const policy = {
      ...DEFAULT_GENERAL_POLICY,
      mode: "warn" as const,
      network: {
        mode: "restricted" as const,
        allowHosts: ["internal.local"],
        denyHosts: []
      }
    };

    const result = evaluatePolicy(createEvent("network", "connect", "github.com"), policy);
    expect(result.allowed).toBe(true);
    expect(result.blocked).toBe(false);
    expect(result.violation?.rule).toBe("network.allowHosts");
  });
});
