import type { ProjectType, SandboxPolicy } from "./policy";

export interface CliEnvironment {
  cwd: string;
  dashboardUrl: string;
  websocketUrl: string;
}

export interface RunOptions {
  dryRun: boolean;
  timeoutSeconds?: number;
  image?: string;
  dashboardUrl?: string;
}

export interface InitOptions {
  force: boolean;
  mode?: "warn" | "block";
}

export interface StatusOptions {
  dashboardUrl?: string;
}

export interface GeneratedPolicyFile {
  projectType: ProjectType;
  path: string;
  policy: SandboxPolicy;
}

export interface AppConfig {
  version: string;
  env: CliEnvironment;
}

export const DEFAULT_CONFIG: AppConfig = {
  version: "0.9.0",
  env: {
    cwd: process.cwd(),
    dashboardUrl: "http://localhost:3000",
    websocketUrl: "ws://localhost:3000/api/live"
  }
};
