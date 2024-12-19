#!/usr/bin/env node
import { Command } from "commander";
import { registerInitCommand } from "./commands/init";
import { registerRunCommand } from "./commands/run";
import { registerStatusCommand } from "./commands/status";
import { printError } from "./output/terminal";

async function main(): Promise<void> {
  const program = new Command();

  program
    .name("fencepost")
    .description("Fencepost CLI: policy-aware sandbox execution for AI-driven workflows")
    .version("0.9.0");

  registerInitCommand(program);
  registerRunCommand(program);
  registerStatusCommand(program);

  await program.parseAsync(process.argv);
}

void main().catch((error: unknown) => {
  if (error instanceof Error) {
    printError(error.message);
  } else {
    printError("Unexpected runtime failure.");
  }
  process.exit(1);
});
