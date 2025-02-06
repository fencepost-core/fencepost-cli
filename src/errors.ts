export type ErrorCode =
  | "CONFIG_NOT_FOUND"
  | "CONFIG_INVALID"
  | "VALIDATION_FAILED"
  | "DOCKER_UNAVAILABLE"
  | "DOCKER_PERMISSION_DENIED"
  | "CONTAINER_START_FAILED"
  | "DASHBOARD_UNAVAILABLE"
  | "API_REQUEST_FAILED"
  | "COMMAND_EXECUTION_FAILED"
  | "POLICY_VIOLATION";

export class FencepostError extends Error {
  public readonly code: ErrorCode;
  public readonly hint: string;
  public readonly causeError?: Error;

  public constructor(code: ErrorCode, message: string, hint: string, causeError?: Error) {
    super(message);
    this.name = "FencepostError";
    this.code = code;
    this.hint = hint;
    this.causeError = causeError;
  }

  public toDisplayMessage(): string {
    return `${this.message}\nHint: ${this.hint}`;
  }
}

export class ConfigError extends FencepostError {
  public constructor(message: string, hint: string, causeError?: Error) {
    super("CONFIG_INVALID", message, hint, causeError);
    this.name = "ConfigError";
  }
}

export class ValidationError extends FencepostError {
  public constructor(message: string, hint: string) {
    super("VALIDATION_FAILED", message, hint);
    this.name = "ValidationError";
  }
}

export class DockerUnavailableError extends FencepostError {
  public constructor(message: string, hint: string, causeError?: Error) {
    super("DOCKER_UNAVAILABLE", message, hint, causeError);
    this.name = "DockerUnavailableError";
  }
}

export class DockerPermissionError extends FencepostError {
  public constructor(message: string, hint: string, causeError?: Error) {
    super("DOCKER_PERMISSION_DENIED", message, hint, causeError);
    this.name = "DockerPermissionError";
  }
}

export class CommandExecutionError extends FencepostError {
  public readonly exitCode?: number;

  public constructor(message: string, hint: string, exitCode?: number, causeError?: Error) {
    super("COMMAND_EXECUTION_FAILED", message, hint, causeError);
    this.name = "CommandExecutionError";
    this.exitCode = exitCode;
  }
}

export class DashboardUnavailableError extends FencepostError {
  public constructor(message: string, hint: string, causeError?: Error) {
    super("DASHBOARD_UNAVAILABLE", message, hint, causeError);
    this.name = "DashboardUnavailableError";
  }
}

export class PolicyViolationError extends FencepostError {
  public constructor(message: string, hint: string) {
    super("POLICY_VIOLATION", message, hint);
    this.name = "PolicyViolationError";
  }
}

export function toFencepostError(error: unknown): FencepostError {
  if (error instanceof FencepostError) {
    return error;
  }

  if (error instanceof Error) {
    return new FencepostError(
      "COMMAND_EXECUTION_FAILED",
      error.message,
      "Retry the command with --dry-run to inspect the generated sandbox configuration.",
      error
    );
  }

  return new FencepostError(
    "COMMAND_EXECUTION_FAILED",
    "An unknown error interrupted command execution.",
    "Retry with verbose shell output and inspect local Docker logs for context."
  );
}
