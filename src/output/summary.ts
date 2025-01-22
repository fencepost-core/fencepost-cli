import type { BaseEvent, EventCounter } from "../types/events";

export function initialCounters(): EventCounter {
  return {
    file: 0,
    network: 0,
    env: 0,
    process: 0,
    violations: 0
  };
}

export function updateCounters(current: EventCounter, event: BaseEvent): EventCounter {
  const next: EventCounter = { ...current };
  next[event.category] += 1;

  if (event.blocked) {
    next.violations += 1;
  }

  return next;
}

export function renderRealtimeSummary(counter: EventCounter): string {
  return [
    `file:${counter.file}`,
    `network:${counter.network}`,
    `env:${counter.env}`,
    `process:${counter.process}`,
    `violations:${counter.violations}`
  ].join(" | ");
}
