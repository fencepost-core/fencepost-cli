import { readFile } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { ConfigError } from "../errors";
import type { SandboxPolicy } from "../types/policy";
import { validatePolicySchema } from "./schema";

export const POLICY_FILE_NAME = ".fencepost.yml";

export async function loadPolicy(cwd: string): Promise<SandboxPolicy> {
  const policyPath = path.join(cwd, POLICY_FILE_NAME);

  let rawContent = "";
  try {
    rawContent = await readFile(policyPath, "utf8");
  } catch (error) {
    throw new ConfigError(
      `Policy file not found at ${policyPath}.`,
      "Run `fencepost init` in this directory to generate a baseline policy.",
      error instanceof Error ? error : undefined
    );
  }

  let parsed: unknown;
  try {
    parsed = YAML.parse(rawContent);
  } catch (error) {
    throw new ConfigError(
      "The .fencepost.yml file could not be parsed.",
      "Review YAML indentation and syntax, then run the command again.",
      error instanceof Error ? error : undefined
    );
  }

  try {
    return validatePolicySchema(parsed);
  } catch (error) {
    if (error instanceof ConfigError) {
      throw error;
    }

    throw new ConfigError(
      "The policy file contains invalid values.",
      "Compare your file with a newly generated template from `fencepost init`.",
      error instanceof Error ? error : undefined
    );
  }
}

export function parsePolicy(content: string): SandboxPolicy {
  const parsed = YAML.parse(content) as unknown;
  return validatePolicySchema(parsed);
}
