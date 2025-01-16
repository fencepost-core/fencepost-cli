import path from "node:path";
import chalk from "chalk";
import type { Command } from "commander";
import { ApiClient } from "../../api/client";
import { createEventStreamClient } from "../../api/ws";
import { createDockerClient, ensureDockerAvailable } from "../../core/docker";
import { ensureImageAvailable } from "../../core/image";
import { mergePolicies } from "../../core/merge";
import { loadPolicy } from "../../core/policy";
import { buildSessionRecord, pushSessionRecord, renderSessionSummary } from "../../core/reporter";
import { toFencepostError } from "../../errors";
import { buildContainerConfig } from "../../core/container";
import { formatEventLine } from "../../output/format";
import { createSpinner, printError, printInfo, printSuccess, printWarning } from "../../output/terminal";
import type { RunOptions } from "../../types/config";
import { executeSandbox } from "./sandbox";

interface RunCommandOptions extends RunOptions {
  dashboardUrl: string;
  timeout: number;
}

function parseTimeout(value: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error("Timeout must be a positive number.");
  }
  return Math.floor(parsed);
}

function renderDryRun(command: string, projectPath: string, image: string, timeoutSeconds: number): void {
  printInfo("Dry-run mode enabled. Sandbox execution skipped.");
  printInfo(`Command: ${command}`);
  printInfo(`Project path: ${projectPath}`);
  printInfo(`Image: ${image}`);
  printInfo(`Timeout: ${timeoutSeconds}s`);
}

export function registerRunCommand(program: Command): void {
  program
    .command("run <command...>")
    .description("Run a command in a monitored Docker sandbox")
    .option("--dry-run", "Preview sandbox configuration without execution", false)
    .option("--timeout <seconds>", "Maximum execution time in seconds", parseTimeout)
    .option("--image <name>", "Override container image")
    .option("--dashboard-url <url>", "Dashboard base URL", "http://localhost:3000")
    .action(async (commandParts: string[], options: RunCommandOptions) => {
      const command = commandParts.join(" ");
      const cwd = process.cwd();
      const policyFilePath = path.join(cwd, ".fencepost.yml");

      try {
        const loadingSpinner = createSpinner("Loading policy file");
        const policy = await loadPolicy(cwd);
        loadingSpinner.succeed("Policy loaded");

        const mergedPolicy = mergePolicies(policy, {
          image: options.image,
          resources:
            options.timeout !== undefined
              ? {
                  ...policy.resources,
                  timeoutSeconds: options.timeout
                }
              : undefined
        });

        if (options.dryRun) {
          const containerPreview = buildContainerConfig(
            {
              image: mergedPolicy.image,
              command,
              projectPath: cwd,
              timeoutSeconds: mergedPolicy.resources.timeoutSeconds
            },
            mergedPolicy
          );

          renderDryRun(command, cwd, mergedPolicy.image, mergedPolicy.resources.timeoutSeconds);
          printInfo(JSON.stringify(containerPreview, null, 2));
          return;
        }

        const dockerSpinner = createSpinner("Checking Docker daemon");
        const docker = createDockerClient();
        await ensureDockerAvailable(docker);
        dockerSpinner.succeed("Docker daemon is available");

        const imageSpinner = createSpinner(`Ensuring image ${mergedPolicy.image} is available`);
        await ensureImageAvailable(docker, mergedPolicy.image);
        imageSpinner.succeed(`Image ready: ${mergedPolicy.image}`);

        printInfo(`Starting sandbox for command: ${command}`);

        const result = await executeSandbox(
          docker,
          {
            image: mergedPolicy.image,
            command,
            projectPath: cwd,
            timeoutSeconds: mergedPolicy.resources.timeoutSeconds
          },
          mergedPolicy,
          {
            timeoutSeconds: mergedPolicy.resources.timeoutSeconds,
            onOutput: (channel, text) => {
              const prefix = channel === "stdout" ? chalk.blue("[STDOUT]") : chalk.red("[STDERR]");
              const lines = text.split("\n").filter((line) => line.trim().length > 0);
              for (const line of lines) {
                process.stdout.write(`${prefix} ${line}\n`);
              }
            }
          }
        );

        for (const event of result.events) {
          printInfo(formatEventLine(event));
        }

        const session = buildSessionRecord({
          id: result.sessionId,
          command,
          startedAt: result.startedAt,
          endedAt: result.endedAt,
          exitCode: result.exitCode,
          policyFile: policyFilePath,
          containerId: result.containerId,
          events: result.events,
          violations: result.violations
        });

        const wsClient = createEventStreamClient(
          options.dashboardUrl.replace(/^http/, "ws") + "/api/live"
        );
        for (const event of session.events) {
          wsClient.sendEvent(event);
        }
        wsClient.close();

        const apiClient = new ApiClient({ baseUrl: options.dashboardUrl, timeoutMs: 2500 });
        const pushed = await pushSessionRecord(apiClient, session);

        if (pushed) {
          printSuccess("Session pushed to dashboard API.");
        } else {
          printWarning("Dashboard API is unreachable. Session summary is available locally.");
        }

        if (result.timedOut) {
          printWarning(`Command exceeded timeout of ${mergedPolicy.resources.timeoutSeconds}s.`);
        }

        process.stdout.write(`${renderSessionSummary(session)}\n`);
        process.exitCode = result.exitCode;
      } catch (error) {
        const normalized = toFencepostError(error);
        printError(normalized.toDisplayMessage());
        process.exitCode = 1;
      }
    });
}
