import chalk from "chalk";
import type { BaseEvent, EventCategory } from "../types/events";

const CATEGORY_COLOR: Record<EventCategory, (message: string) => string> = {
  file: chalk.blue,
  network: chalk.yellow,
  env: chalk.red,
  process: chalk.green
};

export function formatEventPrefix(category: EventCategory): string {
  const color = CATEGORY_COLOR[category];
  return color(`[${category.toUpperCase()}]`);
}

export function formatEventLine(event: BaseEvent): string {
  const prefix = formatEventPrefix(event.category);
  const blocked = event.blocked ? chalk.red(" BLOCKED") : "";
  return `${prefix} ${event.action} ${event.target}${blocked}`;
}

export function formatErrorLine(message: string): string {
  return `${chalk.red("[ERROR]")} ${message}`;
}

export function formatInfoLine(message: string): string {
  return `${chalk.cyan("[INFO]")} ${message}`;
}
