import { mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { detectProjectType } from "../src/commands/init/detect";
import { generatePolicyFile, serializePolicy } from "../src/commands/init/generate";

describe("init command helpers", () => {
  it("detects Node.js projects from package.json", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "fencepost-node-"));
    await writeFile(path.join(directory, "package.json"), "{}", "utf8");

    const projectType = await detectProjectType(directory);
    expect(projectType).toBe("node");
  });

  it("detects Python projects from requirements.txt", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "fencepost-python-"));
    await writeFile(path.join(directory, "requirements.txt"), "requests==2.32.0", "utf8");

    const projectType = await detectProjectType(directory);
    expect(projectType).toBe("python");
  });

  it("generates serialized policy content", () => {
    const output = generatePolicyFile("/workspace/project", "general");
    const content = serializePolicy(output);

    expect(output.path).toContain(".fencepost.yml");
    expect(content).toContain("version: 1");
    expect(content).toContain("writeDeny");
  });
});
