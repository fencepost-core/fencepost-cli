import type { SandboxPolicy } from "../types/policy";

function mergeUnique(base: string[], override: string[]): string[] {
  const set = new Set<string>(base);
  for (const item of override) {
    set.add(item);
  }
  return Array.from(set);
}

export function mergePolicies(base: SandboxPolicy, override: Partial<SandboxPolicy>): SandboxPolicy {
  return {
    version: override.version ?? base.version,
    mode: override.mode ?? base.mode,
    image: override.image ?? base.image,
    files: {
      readAllow: mergeUnique(base.files.readAllow, override.files?.readAllow ?? []),
      readDeny: mergeUnique(base.files.readDeny, override.files?.readDeny ?? []),
      writeAllow: mergeUnique(base.files.writeAllow, override.files?.writeAllow ?? []),
      writeDeny: mergeUnique(base.files.writeDeny, override.files?.writeDeny ?? [])
    },
    network: {
      mode: override.network?.mode ?? base.network.mode,
      allowHosts: mergeUnique(base.network.allowHosts, override.network?.allowHosts ?? []),
      denyHosts: mergeUnique(base.network.denyHosts, override.network?.denyHosts ?? [])
    },
    env: {
      allowPatterns: mergeUnique(base.env.allowPatterns, override.env?.allowPatterns ?? []),
      denyPatterns: mergeUnique(base.env.denyPatterns, override.env?.denyPatterns ?? [])
    },
    process: {
      allowCommands: mergeUnique(base.process.allowCommands, override.process?.allowCommands ?? []),
      denyCommands: mergeUnique(base.process.denyCommands, override.process?.denyCommands ?? [])
    },
    resources: {
      memoryMb: override.resources?.memoryMb ?? base.resources.memoryMb,
      cpuCores: override.resources?.cpuCores ?? base.resources.cpuCores,
      pids: override.resources?.pids ?? base.resources.pids,
      timeoutSeconds: override.resources?.timeoutSeconds ?? base.resources.timeoutSeconds
    }
  };
}
