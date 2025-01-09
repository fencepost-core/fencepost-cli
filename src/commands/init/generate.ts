import path from "node:path";
import YAML from "yaml";
import type { GeneratedPolicyFile } from "../../types/config";
import type { PolicyTemplate, ProjectType } from "../../types/policy";
import { generalTemplate } from "./templates/general";
import { nodeTemplate } from "./templates/node";
import { pythonTemplate } from "./templates/python";

function resolveTemplate(projectType: ProjectType): PolicyTemplate {
  if (projectType === "node") {
    return nodeTemplate;
  }

  if (projectType === "python") {
    return pythonTemplate;
  }

  return generalTemplate;
}

export function generatePolicyFile(cwd: string, projectType: ProjectType): GeneratedPolicyFile {
  const template = resolveTemplate(projectType);

  return {
    projectType,
    path: path.join(cwd, ".fencepost.yml"),
    policy: template.policy
  };
}

export function serializePolicy(policyFile: GeneratedPolicyFile): string {
  return YAML.stringify(policyFile.policy, {
    prettyErrors: true,
    indent: 2
  });
}
