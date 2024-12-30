import type { ProjectType, SandboxPolicy } from "../types/policy";

export const DEFAULT_NODE_POLICY: SandboxPolicy = {
  version: 1,
  mode: "block",
  image: "node:20-alpine",
  files: {
    readAllow: ["./src/**", "./package.json", "./package-lock.json", "./node_modules/**"],
    readDeny: ["./.git/**", "./.env*"],
    writeAllow: ["/tmp/**"],
    writeDeny: ["./**"]
  },
  network: {
    mode: "restricted",
    allowHosts: ["registry.npmjs.org", "api.github.com", "*"],
    denyHosts: []
  },
  env: {
    allowPatterns: ["NODE_*", "PATH", "HOME", "CI"],
    denyPatterns: ["SECRET_*", "*_TOKEN", "*_KEY"]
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
};

export const DEFAULT_PYTHON_POLICY: SandboxPolicy = {
  version: 1,
  mode: "block",
  image: "python:3.12-alpine",
  files: {
    readAllow: ["./src/**", "./requirements.txt", "./venv/**", "./pyproject.toml"],
    readDeny: ["./.git/**", "./.env*"],
    writeAllow: ["/tmp/**"],
    writeDeny: ["./**"]
  },
  network: {
    mode: "restricted",
    allowHosts: ["pypi.org", "files.pythonhosted.org", "*"],
    denyHosts: []
  },
  env: {
    allowPatterns: ["PYTHON*", "PATH", "HOME", "CI"],
    denyPatterns: ["SECRET_*", "*_TOKEN", "*_KEY"]
  },
  process: {
    allowCommands: ["python*", "pip*", "sh", "bash"],
    denyCommands: []
  },
  resources: {
    memoryMb: 256,
    cpuCores: 1,
    pids: 100,
    timeoutSeconds: 900
  }
};

export const DEFAULT_GENERAL_POLICY: SandboxPolicy = {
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
    denyPatterns: ["SECRET_*", "*_TOKEN", "*_KEY"]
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
};

export function getDefaultPolicy(projectType: ProjectType): SandboxPolicy {
  switch (projectType) {
    case "node":
      return DEFAULT_NODE_POLICY;
    case "python":
      return DEFAULT_PYTHON_POLICY;
    case "rust":
    case "go":
    case "general":
    default:
      return DEFAULT_GENERAL_POLICY;
  }
}
