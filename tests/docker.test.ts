import { buildContainerConfig } from "../src/core/container";
import { createDockerClient } from "../src/core/docker";
import { buildMountConfig } from "../src/core/mounts";
import { buildNetworkConfig } from "../src/core/network";
import { DEFAULT_GENERAL_POLICY } from "../src/core/defaults";

describe("docker integration utilities", () => {
  it("creates a Docker client instance", () => {
    const docker = createDockerClient();
    expect(docker).toBeDefined();
  });

  it("builds read-only project mount with writable /tmp", () => {
    const mounts = buildMountConfig("/tmp/project");
    expect(mounts.binds[0]).toContain(":/workspace:ro");
    expect(Object.keys(mounts.tmpfs)).toContain("/tmp");
  });

  it("builds network config for restricted mode", () => {
    const network = buildNetworkConfig({
      mode: "restricted",
      allowHosts: ["*"] ,
      denyHosts: []
    });

    expect(network.networkMode).toBe("bridge");
    expect(network.dns).toBeDefined();
  });

  it("adds resource limits to container config", () => {
    const config = buildContainerConfig(
      {
        image: "node:20-alpine",
        command: "npm test",
        projectPath: "/workspace",
        timeoutSeconds: 120
      },
      DEFAULT_GENERAL_POLICY
    );

    expect(config.hostConfig.memory).toBe(256 * 1024 * 1024);
    expect(config.hostConfig.nanoCpus).toBe(1_000_000_000);
    expect(config.hostConfig.pidsLimit).toBe(100);
  });
});
