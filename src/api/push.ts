import type { BaseEvent } from "../types/events";
import type { SessionPushResponse, SessionRecord } from "../types/session";
import { ApiClient } from "./client";

export interface PushPayload {
  session: Omit<SessionRecord, "events" | "violations">;
  events: BaseEvent[];
}

export async function pushSession(
  client: ApiClient,
  payload: PushPayload
): Promise<SessionPushResponse | null> {
  const response = await client.post<SessionPushResponse, PushPayload>("/api/sessions", payload);

  if (!response.ok || !response.data) {
    return null;
  }

  return response.data;
}
