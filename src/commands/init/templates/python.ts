import type { PolicyTemplate } from "../../../types/policy";

export const pythonTemplate: PolicyTemplate = {
  name: "python",
  description: "Python project baseline with source and virtual environment read access.",
  policy: {
    version: 1,
    mode: "block",
    image: "python:3.12-alpine",
    files: {
      readAllow: ["./src/**", "./venv/**", "./requirements.txt", "./pyproject.toml"],
      readDeny: ["./.env*", "./.git/**"],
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
      denyPatterns: ["SECRET_*", "*_TOKEN"]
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
  }
};
