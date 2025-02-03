import WebSocket from "ws";
import type { BaseEvent } from "../types/events";

export interface EventStreamClient {
  sendEvent(event: BaseEvent): void;
  close(): void;
}

export function createEventStreamClient(url: string): EventStreamClient {
  const ws = new WebSocket(url);
  let isReady = false;

  ws.on("open", () => {
    isReady = true;
  });

  ws.on("close", () => {
    isReady = false;
  });

  ws.on("error", () => {
    isReady = false;
  });

  return {
    sendEvent(event: BaseEvent): void {
      if (!isReady) {
        return;
      }

      ws.send(JSON.stringify(event));
    },
    close(): void {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    }
  };
}
