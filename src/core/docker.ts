import Docker from "dockerode";
import { DockerPermissionError, DockerUnavailableError } from "../errors";

export interface DockerStatus {
  ok: boolean;
  version?: string;
  apiVersion?: string;
}

export function createDockerClient(): Docker {
  if (process.platform === "win32") {
    return new Docker({ socketPath: "//./pipe/docker_engine" });
  }

  return new Docker({ socketPath: "/var/run/docker.sock" });
}

async function pingDocker(docker: Docker): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    docker.ping((error?: Error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

export async function ensureDockerAvailable(docker: Docker): Promise<DockerStatus> {
  try {
    await pingDocker(docker);
    const info = await docker.info();
    const version = await docker.version();

    return {
      ok: true,
      version: version.Version,
      apiVersion: info.ServerVersion
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes("permission denied")) {
      throw new DockerPermissionError(
        "Fencepost cannot access the Docker socket.",
        "Add your user to the docker group or run Docker Desktop with permissions enabled.",
        error
      );
    }

    throw new DockerUnavailableError(
      "Docker daemon is not reachable.",
      "Start Docker Desktop or the Docker daemon service, then retry.",
      error instanceof Error ? error : undefined
    );
  }
}
