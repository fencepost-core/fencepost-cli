import { access } from "node:fs/promises";
import path from "node:path";
import type { ProjectType } from "../../types/policy";

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function detectProjectType(cwd: string): Promise<ProjectType> {
  const markers: Array<{ file: string; type: ProjectType }> = [
    { file: "package.json", type: "node" },
    { file: "requirements.txt", type: "python" },
    { file: "pyproject.toml", type: "python" },
    { file: "Cargo.toml", type: "rust" },
    { file: "go.mod", type: "go" }
  ];

  for (const marker of markers) {
    const markerPath = path.join(cwd, marker.file);
    if (await fileExists(markerPath)) {
      return marker.type;
    }
  }

  return "general";
}
