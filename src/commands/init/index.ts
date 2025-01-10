import { access, writeFile } from "node:fs/promises";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import type { Command } from "commander";
import { detectProjectType } from "./detect";
import { generatePolicyFile, serializePolicy } from "./generate";
import { printInfo, printSuccess, printWarning } from "../../output/terminal";
import type { InitOptions } from "../../types/config";

async function confirmOverwrite(filePath: string): Promise<boolean> {
  const rl = readline.createInterface({ input, output });

  try {
    const answer = await rl.question(
      `Policy file already exists at ${filePath}. Overwrite it? (y/N): `
    );
    return ["y", "yes"].includes(answer.trim().toLowerCase());
  } finally {
    rl.close();
  }
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function printPolicySummary(projectType: string, content: string): void {
  const lines = content.trim().split("\n");
  printInfo(`Detected project type: ${projectType}`);
  printInfo(`Generated ${lines.length} policy lines.`);
  printInfo("Key security defaults:");
  printInfo("- Read-only project mount");
  printInfo("- Writable /tmp only");
  printInfo("- Denied environment patterns: SECRET_* and *_TOKEN");
}

export function registerInitCommand(program: Command): void {
  program
    .command("init")
    .description("Initialize a .fencepost.yml policy file")
    .option("--force", "Overwrite an existing policy file without prompt", false)
    .action(async (options: InitOptions) => {
      const cwd = process.cwd();
      const projectType = await detectProjectType(cwd);
      const policyFile = generatePolicyFile(cwd, projectType);

      const alreadyExists = await exists(policyFile.path);
      if (alreadyExists && !options.force) {
        const approved = await confirmOverwrite(policyFile.path);
        if (!approved) {
          printWarning("Initialization canceled. Existing policy file was kept.");
          return;
        }
      }

      const content = serializePolicy(policyFile);
      await writeFile(policyFile.path, content, "utf8");

      printSuccess(`Policy written to ${policyFile.path}`);
      printPolicySummary(projectType, content);
    });
}
