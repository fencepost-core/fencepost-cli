import { type Readable } from "node:stream";
import type Docker from "dockerode";
import { randomUUID } from "node:crypto";
import { CommandExecutionError } from "../../errors";
import { collectEvents } from "../../core/collector";
import { createSandboxContainer, type SandboxSpec } from "../../core/container";
import type { BaseEvent } from "../../types/events";
import type { SandboxPolicy } from "../../types/policy";
import type { SessionViolation } from "../../types/session";
import { consumeDockerMuxStream, type StreamChannel } from "./stream";

export interface SandboxExecutionResult {
  sessionId: string;
  containerId: string;
  startedAt: string;
  endedAt: string;
  exitCode: number;
  logs: string;
  events: BaseEvent[];
  violations: SessionViolation[];
  timedOut: boolean;
}

export interface SandboxExecutionOptions {
  timeoutSeconds: number;
  onOutput: (channel: StreamChannel, text: string) => void;
}

export async function executeSandbox(
  docker: Docker,
  spec: SandboxSpec,
  policy: SandboxPolicy,
  options: SandboxExecutionOptions
): Promise<SandboxExecutionResult> {
  const sessionId = randomUUID();
  const container = await createSandboxContainer(docker, spec, policy);
  const containerId = container.id;

  let startedAt = new Date().toISOString();
  let endedAt = startedAt;
  let logs = "";
  let timedOut = false;
  let rawExitCode = 1;

  const attachStream = (await container.attach({
    stream: true,
    stdout: true,
    stderr: true
  })) as unknown as Readable;

  const streamPromise = consumeDockerMuxStream(attachStream, {
    onChunk: (channel, text) => {
      logs += text;
      options.onOutput(channel, text);
    }
  });

  let timeoutHandle: NodeJS.Timeout | undefined;

  try {
    await container.start();
    startedAt = new Date().toISOString();

    timeoutHandle = setTimeout(() => {
      timedOut = true;
      void container.kill({ signal: "SIGKILL" }).catch(() => {
        return;
      });
    }, options.timeoutSeconds * 1000);

    const waitResult = (await container.wait()) as { StatusCode?: number };
    rawExitCode = typeof waitResult.StatusCode === "number" ? waitResult.StatusCode : 1;
    endedAt = new Date().toISOString();

    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
      timeoutHandle = undefined;
    }

    const logsBuffer = await container.logs({ stdout: true, stderr: true, timestamps: false });
    const merged = logsBuffer.toString("utf8");
    if (merged.length > logs.length) {
      logs = merged;
    }

    await streamPromise;

    const collection = await collectEvents(container, logs, sessionId, policy);
    const exitCode = timedOut ? 124 : rawExitCode;

    return {
      sessionId,
      containerId,
      startedAt,
      endedAt,
      exitCode,
      logs,
      events: collection.events,
      violations: collection.violations,
      timedOut
    };
  } catch (error) {
    throw new CommandExecutionError(
      "Sandbox execution failed before completion.",
      "Inspect Docker daemon logs and verify the command can run in the selected container image.",
      undefined,
      error instanceof Error ? error : undefined
    );
  } finally {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }

    try {
      await container.remove({ force: true });
    } catch {
      // Ignore cleanup failures after execution has completed.
    }
  }
}
