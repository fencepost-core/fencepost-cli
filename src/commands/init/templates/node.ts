import type { PolicyTemplate } from "../../../types/policy";

export const nodeTemplate: PolicyTemplate = {
  name: "node",
  description: "Node.js project baseline with source and dependency read access.",
  policy: {
    version: 1,
    mode: "block",
    image: "node:20-alpine",
    files: {
      readAllow: ["./src/**", "./node_modules/**", "./package.json", "./package-lock.json"],
      readDeny: ["./.env*", "./.git/**"],
      writeAllow: ["/tmp/**"],
      writeDeny: ["./**"]
    },
    network: {
      mode: "restricted",
      allowHosts: ["registry.npmjs.org", "github.com", "*"],
      denyHosts: []
    },
    env: {
      allowPatterns: ["NODE_*", "PATH", "HOME", "CI"],
      denyPatterns: ["SECRET_*", "*_TOKEN"]
    },
    process: {
      allowCommands: ["node*", "npm*", "npx*", "sh", "bash"],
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
