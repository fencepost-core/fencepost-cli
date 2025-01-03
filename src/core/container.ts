import Docker from "dockerode";
import { CommandExecutionError } from "../errors";
import type { SandboxPolicy } from "../types/policy";
import { buildMountConfig } from "./mounts";
import { buildNetworkConfig } from "./network";

export interface SandboxSpec {
  image: string;
  command: string;
  projectPath: string;
  timeoutSeconds: number;
}

export interface SandboxContainerConfig {
  image: string;
  command: string[];
  hostConfig: {
    binds: string[];
    tmpfs: Record<string, string>;
    networkMode: string;
    memory: number;
    nanoCpus: number;
    pidsLimit: number;
    readonlyRootfs: boolean;
    autoRemove: boolean;
    dns?: string[];
    securityOpt: string[];
  };
  workingDir: string;
}

export interface SandboxRunResult {
  containerId: string;
  exitCode: number;
  startedAt: string;
  endedAt: string;
  logs: string;
}

export function buildContainerConfig(spec: SandboxSpec, policy: SandboxPolicy): SandboxContainerConfig {
  const mountConfig = buildMountConfig(spec.projectPath);
  const networkConfig = buildNetworkConfig(policy.network);

  return {
    image: spec.image,
    command: ["/bin/sh", "-lc", spec.command],
    hostConfig: {
      binds: mountConfig.binds,
      tmpfs: mountConfig.tmpfs,
      networkMode: networkConfig.networkMode,
      memory: policy.resources.memoryMb * 1024 * 1024,
      nanoCpus: Math.floor(policy.resources.cpuCores * 1_000_000_000),
      pidsLimit: policy.resources.pids,
      readonlyRootfs: true,
      autoRemove: false,
      dns: networkConfig.dns,
      securityOpt: ["no-new-privileges:true"]
    },
    workingDir: "/workspace"
  };
}

export async function createSandboxContainer(
  docker: Docker,
  spec: SandboxSpec,
  policy: SandboxPolicy
): Promise<Docker.Container> {
  const containerConfig = buildContainerConfig(spec, policy);

  try {
    return await docker.createContainer({
      Image: containerConfig.image,
      Cmd: containerConfig.command,
      WorkingDir: containerConfig.workingDir,
      Tty: false,
      OpenStdin: false,
      AttachStdout: true,
      AttachStderr: true,
      HostConfig: {
        Binds: containerConfig.hostConfig.binds,
        Tmpfs: containerConfig.hostConfig.tmpfs,
        NetworkMode: containerConfig.hostConfig.networkMode,
        Memory: containerConfig.hostConfig.memory,
        NanoCpus: containerConfig.hostConfig.nanoCpus,
        PidsLimit: containerConfig.hostConfig.pidsLimit,
        ReadonlyRootfs: containerConfig.hostConfig.readonlyRootfs,
        AutoRemove: containerConfig.hostConfig.autoRemove,
        Dns: containerConfig.hostConfig.dns,
        SecurityOpt: containerConfig.hostConfig.securityOpt
      }
    });
  } catch (error) {
    throw new CommandExecutionError(
      "Docker failed to create a sandbox container.",
      "Confirm that the selected image exists and your Docker daemon has sufficient resources.",
      undefined,
      error instanceof Error ? error : undefined
    );
  }
}
