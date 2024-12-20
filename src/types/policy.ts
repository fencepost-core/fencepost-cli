import type { EventCategory } from "./events";

export type PolicyMode = "warn" | "block";

export interface FilePolicyRules {
  readAllow: string[];
  readDeny: string[];
  writeAllow: string[];
  writeDeny: string[];
}

export interface NetworkPolicyRules {
  mode: "allow" | "none" | "restricted";
  allowHosts: string[];
  denyHosts: string[];
}

export interface EnvPolicyRules {
  allowPatterns: string[];
  denyPatterns: string[];
}

export interface ProcessPolicyRules {
  allowCommands: string[];
  denyCommands: string[];
}

export interface SandboxResources {
  memoryMb: number;
  cpuCores: number;
  pids: number;
  timeoutSeconds: number;
}

export interface SandboxPolicy {
  version: number;
  mode: PolicyMode;
  image: string;
  files: FilePolicyRules;
  network: NetworkPolicyRules;
  env: EnvPolicyRules;
  process: ProcessPolicyRules;
  resources: SandboxResources;
}

export interface PolicyViolation {
  category: EventCategory;
  action: string;
  target: string;
  rule: string;
  severity: "warn" | "block";
  blocked: boolean;
  message: string;
}

export interface PolicyEvaluationResult {
  allowed: boolean;
  blocked: boolean;
  violation?: PolicyViolation;
}

export interface PolicyTemplate {
  name: string;
  description: string;
  policy: SandboxPolicy;
}

export type ProjectType = "node" | "python" | "rust" | "go" | "general";
