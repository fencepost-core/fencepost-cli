import Docker from "dockerode";
import { CommandExecutionError } from "../errors";

function hasImage(images: Docker.ImageInfo[], imageName: string): boolean {
  for (const image of images) {
    if (!image.RepoTags) {
      continue;
    }
    if (image.RepoTags.includes(imageName)) {
      return true;
    }
  }
  return false;
}

async function pullImage(docker: Docker, imageName: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    docker.pull(imageName, (error: Error | null, stream: NodeJS.ReadableStream) => {
      if (error || !stream) {
        reject(
          new CommandExecutionError(
            `Failed to pull container image ${imageName}.`,
            "Check network access and image name, then retry.",
            undefined,
            error ?? undefined
          )
        );
        return;
      }

      docker.modem.followProgress(stream, (progressError: Error | null) => {
        if (progressError) {
          reject(
            new CommandExecutionError(
              `Image pull failed for ${imageName}.`,
              "Verify Docker registry connectivity and image permissions.",
              undefined,
              progressError
            )
          );
          return;
        }
        resolve();
      });
    });
  });
}

export async function ensureImageAvailable(docker: Docker, imageName: string): Promise<void> {
  const images = await docker.listImages();
  if (hasImage(images, imageName)) {
    return;
  }

  await pullImage(docker, imageName);
}
