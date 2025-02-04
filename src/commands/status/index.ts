import type { Command } from "commander";
import { ApiClient } from "../../api/client";
import { printError, printInfo, printSuccess } from "../../output/terminal";
import type { StatusOptions } from "../../types/config";
import { checkDashboardHealth, checkDockerHealth } from "./health";
import { normalizeSessionStats, renderSessionStatus } from "./sessions";

export function registerStatusCommand(program: Command): void {
  program
    .command("status")
    .description("Check dashboard and Docker runtime status")
    .option("--dashboard-url <url>", "Dashboard base URL", "http://localhost:3000")
    .action(async (options: StatusOptions) => {
      const dashboardUrl = options.dashboardUrl ?? "http://localhost:3000";

      const dashboard = await checkDashboardHealth(dashboardUrl);
      if (dashboard.reachable) {
        printSuccess(`Dashboard reachable at ${dashboardUrl}`);
      } else {
        printError(`Dashboard unreachable at ${dashboardUrl}`);
      }

      try {
        const docker = await checkDockerHealth();
        printSuccess(`Docker daemon is running (version: ${docker.version ?? "unknown"})`);
      } catch (error) {
        if (error instanceof Error) {
          printError(error.message);
        } else {
          printError("Docker health check failed.");
        }
      }

      if (dashboard.reachable) {
        const client = new ApiClient({ baseUrl: dashboardUrl });
        const response = await client.get<Record<string, unknown>>("/api/stats");
        if (response.ok && response.data) {
          const stats = normalizeSessionStats(response.data);
          printInfo(renderSessionStatus(stats));
        } else {
          printInfo("Unable to fetch session statistics from dashboard.");
        }
      }
    });
}
