import type { Readable } from "node:stream";

export type StreamChannel = "stdout" | "stderr";

export interface StreamHandlers {
  onChunk: (channel: StreamChannel, chunk: string) => void;
}

function parseFrameSize(header: Buffer): number {
  return header.readUInt32BE(4);
}

export function consumeDockerMuxStream(stream: Readable, handlers: StreamHandlers): Promise<void> {
  return new Promise((resolve, reject) => {
    let buffer = Buffer.alloc(0);

    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);

      while (buffer.length >= 8) {
        const header = buffer.subarray(0, 8);
        const size = parseFrameSize(header);

        if (buffer.length < 8 + size) {
          break;
        }

        const payload = buffer.subarray(8, 8 + size).toString("utf8");
        const streamType = header[0];

        if (streamType === 1) {
          handlers.onChunk("stdout", payload);
        } else if (streamType === 2) {
          handlers.onChunk("stderr", payload);
        }

        buffer = buffer.subarray(8 + size);
      }
    });

    stream.on("end", () => {
      resolve();
    });

    stream.on("error", (error) => {
      reject(error);
    });
  });
}
