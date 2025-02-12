import { parsePolicy } from "../src/core/policy";

describe("policy parser", () => {
  it("parses a valid YAML policy", () => {
    const yaml = `
version: 1
mode: block
image: node:20-alpine
files:
  readAllow: ["./src/**"]
  readDeny: ["./.env*"]
  writeAllow: ["/tmp/**"]
  writeDeny: ["./**"]
network:
  mode: restricted
  allowHosts: ["*"]
  denyHosts: []
env:
  allowPatterns: ["*"]
  denyPatterns: ["SECRET_*"]
process:
  allowCommands: ["*"]
  denyCommands: []
resources:
  memoryMb: 256
  cpuCores: 1
  pids: 100
  timeoutSeconds: 120
`;

    const policy = parsePolicy(yaml);
    expect(policy.version).toBe(1);
    expect(policy.files.readAllow).toContain("./src/**");
    expect(policy.resources.timeoutSeconds).toBe(120);
  });

  it("applies defaults when optional blocks are omitted", () => {
    const yaml = `
version: 1
mode: warn
image: alpine:3.20
`;

    const policy = parsePolicy(yaml);
    expect(policy.mode).toBe("warn");
    expect(policy.files.readAllow).toContain("./**");
    expect(policy.network.mode).toBe("allow");
  });

  it("throws when value types are invalid", () => {
    const yaml = `
version: 1
image: 42
`;

    expect(() => parsePolicy(yaml)).toThrow();
  });
});
