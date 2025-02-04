import { ApiClient } from "../../api/client";
import { createDockerClient, ensureDockerAvailable, type DockerStatus } from "../../core/docker";

export interface DashboardHealth {
  reachable: boolean;
  details?: Record<string, unknown>;
}

export async function checkDashboardHealth(baseUrl: string): Promise<DashboardHealth> {
  const client = new ApiClient({ baseUrl, timeoutMs: 2000 });
  const response = await client.get<Record<string, unknown>>("/api/stats");

  if (!response.ok || !response.data) {
    return { reachable: false };
  }

  return {
    reachable: true,
    details: response.data
  };
}

export async function checkDockerHealth(): Promise<DockerStatus> {
  const docker = createDockerClient();
  return ensureDockerAvailable(docker);
}
