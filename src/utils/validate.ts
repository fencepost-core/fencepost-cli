import { ValidationError } from "../errors";

export function assertNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationError(`${field} must be a non-empty string.`, `Set a valid value for ${field}.`);
  }

  return value;
}

export function assertStringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value)) {
    throw new ValidationError(`${field} must be an array of strings.`, `Set ${field} as YAML list entries.`);
  }

  const result: string[] = [];

  for (const item of value) {
    if (typeof item !== "string" || item.trim().length === 0) {
      throw new ValidationError(
        `${field} contains an invalid entry.`,
        `Ensure every ${field} item is a non-empty string.`
      );
    }

    result.push(item);
  }

  return result;
}

export function assertNumberInRange(
  value: unknown,
  field: string,
  min: number,
  max: number
): number {
  if (typeof value !== "number" || Number.isNaN(value) || value < min || value > max) {
    throw new ValidationError(
      `${field} must be a number between ${min} and ${max}.`,
      `Set ${field} to a numeric value within the allowed range.`
    );
  }

  return value;
}

export function assertObject(value: unknown, field: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ValidationError(`${field} must be an object.`, `Set ${field} as a YAML object block.`);
  }

  return value as Record<string, unknown>;
}

export function optionalStringArray(
  value: unknown,
  field: string,
  fallback: string[] = []
): string[] {
  if (value === undefined || value === null) {
    return fallback;
  }

  return assertStringArray(value, field);
}

export function optionalNumber(
  value: unknown,
  field: string,
  fallback: number,
  min: number,
  max: number
): number {
  if (value === undefined || value === null) {
    return fallback;
  }

  return assertNumberInRange(value, field, min, max);
}
