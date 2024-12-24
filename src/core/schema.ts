import type { SandboxPolicy } from "../types/policy";
import {
  assertNonEmptyString,
  assertObject,
  optionalNumber,
  optionalStringArray
} from "../utils/validate";

export function validatePolicySchema(input: unknown): SandboxPolicy {
  const raw = assertObject(input, "policy");

  const version = optionalNumber(raw.version, "version", 1, 1, 1);
  const mode = raw.mode === "warn" ? "warn" : "block";
  const image = assertNonEmptyString(raw.image ?? "node:20-alpine", "image");

  const files = assertObject(raw.files ?? {}, "files");
  const network = assertObject(raw.network ?? {}, "network");
  const env = assertObject(raw.env ?? {}, "env");
  const process = assertObject(raw.process ?? {}, "process");
  const resources = assertObject(raw.resources ?? {}, "resources");

  const networkMode = network.mode;
  const parsedNetworkMode: "allow" | "none" | "restricted" =
    networkMode === "none" || networkMode === "restricted" ? networkMode : "allow";

  return {
    version,
    mode,
    image,
    files: {
      readAllow: optionalStringArray(files.readAllow, "files.readAllow", ["./**"]),
      readDeny: optionalStringArray(files.readDeny, "files.readDeny", []),
      writeAllow: optionalStringArray(files.writeAllow, "files.writeAllow", []),
      writeDeny: optionalStringArray(files.writeDeny, "files.writeDeny", ["/**"])
    },
    network: {
      mode: parsedNetworkMode,
      allowHosts: optionalStringArray(network.allowHosts, "network.allowHosts", ["*"]),
      denyHosts: optionalStringArray(network.denyHosts, "network.denyHosts", [])
    },
    env: {
      allowPatterns: optionalStringArray(env.allowPatterns, "env.allowPatterns", ["*"]),
      denyPatterns: optionalStringArray(env.denyPatterns, "env.denyPatterns", ["SECRET_*", "*_TOKEN"])
    },
    process: {
      allowCommands: optionalStringArray(process.allowCommands, "process.allowCommands", ["*"]),
      denyCommands: optionalStringArray(process.denyCommands, "process.denyCommands", [])
    },
    resources: {
      memoryMb: optionalNumber(resources.memoryMb, "resources.memoryMb", 256, 64, 8192),
      cpuCores: optionalNumber(resources.cpuCores, "resources.cpuCores", 1, 0.1, 8),
      pids: optionalNumber(resources.pids, "resources.pids", 100, 32, 8192),
      timeoutSeconds: optionalNumber(resources.timeoutSeconds, "resources.timeoutSeconds", 900, 5, 7200)
    }
  };
}
