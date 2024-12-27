import type { BaseEvent } from "../types/events";
import type { PolicyEvaluationResult, SandboxPolicy } from "../types/policy";
import { matchesAnyGlob } from "./matcher";

function evaluateFileAccess(event: BaseEvent, policy: SandboxPolicy): PolicyEvaluationResult {
  const deniedRead = event.action === "read" && matchesAnyGlob(event.target, policy.files.readDeny);
  const deniedWrite =
    (event.action === "write" || event.action === "delete") &&
    matchesAnyGlob(event.target, policy.files.writeDeny);

  if (deniedRead || deniedWrite) {
    const blocked = policy.mode === "block";
    return {
      allowed: !blocked,
      blocked,
      violation: {
        category: "file",
        action: event.action,
        target: event.target,
        rule: deniedRead ? "files.readDeny" : "files.writeDeny",
        severity: policy.mode,
        blocked,
        message: `File access denied by ${deniedRead ? "read" : "write"} rule.`
      }
    };
  }

  if (event.action === "read" && !matchesAnyGlob(event.target, policy.files.readAllow)) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "file",
        action: event.action,
        target: event.target,
        rule: "files.readAllow",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "File read path does not match allow list."
      }
    };
  }

  if (
    (event.action === "write" || event.action === "delete") &&
    !matchesAnyGlob(event.target, policy.files.writeAllow)
  ) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "file",
        action: event.action,
        target: event.target,
        rule: "files.writeAllow",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "File write path does not match allow list."
      }
    };
  }

  return { allowed: true, blocked: false };
}

function evaluateNetwork(event: BaseEvent, policy: SandboxPolicy): PolicyEvaluationResult {
  if (policy.network.mode === "none") {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "network",
        action: event.action,
        target: event.target,
        rule: "network.mode",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "Network access is disabled by policy."
      }
    };
  }

  if (matchesAnyGlob(event.target, policy.network.denyHosts)) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "network",
        action: event.action,
        target: event.target,
        rule: "network.denyHosts",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "Network target is denied by policy."
      }
    };
  }

  if (policy.network.mode === "restricted" && !matchesAnyGlob(event.target, policy.network.allowHosts)) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "network",
        action: event.action,
        target: event.target,
        rule: "network.allowHosts",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "Network target is outside the allowed host list."
      }
    };
  }

  return { allowed: true, blocked: false };
}

function evaluateEnv(event: BaseEvent, policy: SandboxPolicy): PolicyEvaluationResult {
  if (matchesAnyGlob(event.target, policy.env.denyPatterns)) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "env",
        action: event.action,
        target: event.target,
        rule: "env.denyPatterns",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "Environment variable access denied by policy."
      }
    };
  }

  if (!matchesAnyGlob(event.target, policy.env.allowPatterns)) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "env",
        action: event.action,
        target: event.target,
        rule: "env.allowPatterns",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "Environment variable is outside the allow list."
      }
    };
  }

  return { allowed: true, blocked: false };
}

function evaluateProcess(event: BaseEvent, policy: SandboxPolicy): PolicyEvaluationResult {
  if (matchesAnyGlob(event.target, policy.process.denyCommands)) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "process",
        action: event.action,
        target: event.target,
        rule: "process.denyCommands",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "Process execution denied by policy."
      }
    };
  }

  if (!matchesAnyGlob(event.target, policy.process.allowCommands)) {
    return {
      allowed: policy.mode !== "block",
      blocked: policy.mode === "block",
      violation: {
        category: "process",
        action: event.action,
        target: event.target,
        rule: "process.allowCommands",
        severity: policy.mode,
        blocked: policy.mode === "block",
        message: "Process command is outside the allow list."
      }
    };
  }

  return { allowed: true, blocked: false };
}

export function evaluatePolicy(event: BaseEvent, policy: SandboxPolicy): PolicyEvaluationResult {
  switch (event.category) {
    case "file":
      return evaluateFileAccess(event, policy);
    case "network":
      return evaluateNetwork(event, policy);
    case "env":
      return evaluateEnv(event, policy);
    case "process":
      return evaluateProcess(event, policy);
    default:
      return { allowed: true, blocked: false };
  }
}
