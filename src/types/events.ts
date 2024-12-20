export type EventCategory = "file" | "network" | "env" | "process";

export type EventAction =
  | "read"
  | "write"
  | "delete"
  | "connect"
  | "spawn"
  | "access"
  | "inspect";

export interface BaseEvent {
  id: string;
  sessionId: string;
  timestamp: string;
  category: EventCategory;
  action: EventAction;
  target: string;
  blocked: boolean;
  details?: EventDetails;
}

export interface FileEventDetails {
  mode?: string;
  bytes?: number;
  containerPath?: string;
}

export interface NetworkEventDetails {
  host?: string;
  port?: number;
  protocol?: "tcp" | "udp" | "http" | "https";
  method?: string;
  statusCode?: number;
}

export interface EnvEventDetails {
  variable?: string;
  source?: "process" | "shell" | "runtime";
}

export interface ProcessEventDetails {
  pid?: number;
  parentPid?: number;
  command?: string;
  cwd?: string;
}

export type EventDetails =
  | FileEventDetails
  | NetworkEventDetails
  | EnvEventDetails
  | ProcessEventDetails
  | Record<string, string | number | boolean | null>;

export interface EventCounter {
  file: number;
  network: number;
  env: number;
  process: number;
  violations: number;
}

export const EVENT_CATEGORIES: ReadonlyArray<EventCategory> = [
  "file",
  "network",
  "env",
  "process"
];

export const EVENT_ACTIONS: ReadonlyArray<EventAction> = [
  "read",
  "write",
  "delete",
  "connect",
  "spawn",
  "access",
  "inspect"
];

export function isEventCategory(value: string): value is EventCategory {
  return EVENT_CATEGORIES.includes(value as EventCategory);
}

export function isEventAction(value: string): value is EventAction {
  return EVENT_ACTIONS.includes(value as EventAction);
}
