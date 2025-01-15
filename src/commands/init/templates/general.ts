import type { PolicyTemplate } from "../../../types/policy";

export const generalTemplate: PolicyTemplate = {
  name: "general",
  description: "General baseline policy with full project read and restricted write behavior.",
  policy: {
    version: 1,
    mode: "block",
    image: "alpine:3.20",
    files: {
      readAllow: ["./**"],
      readDeny: ["./.git/**"],
      writeAllow: ["/tmp/**"],
      writeDeny: ["./**"]
    },
    network: {
      mode: "restricted",
      allowHosts: ["*"],
      denyHosts: []
    },
    env: {
      allowPatterns: ["PATH", "HOME", "CI"],
      denyPatterns: ["SECRET_*", "*_TOKEN"]
    },
    process: {
      allowCommands: ["*"],
      denyCommands: []
    },
    resources: {
      memoryMb: 256,
      cpuCores: 1,
      pids: 100,
      timeoutSeconds: 900
    }
  }
};
