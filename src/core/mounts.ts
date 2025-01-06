import path from "node:path";

export interface MountConfig {
  binds: string[];
  tmpfs: Record<string, string>;
}

export function buildMountConfig(projectPath: string): MountConfig {
  const resolvedPath = path.resolve(projectPath);

  return {
    binds: [`${resolvedPath}:/workspace:ro`],
    tmpfs: {
      "/tmp": "rw,noexec,nosuid,size=67108864"
    }
  };
}
