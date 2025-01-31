import { DashboardUnavailableError } from "../errors";

export interface ApiClientOptions {
  baseUrl: string;
  timeoutMs?: number;
}

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export class ApiClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  public constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.timeoutMs = options.timeoutMs ?? 3000;
  }

  public async get<T>(path: string): Promise<ApiResponse<T>> {
    return this.request<T>("GET", path);
  }

  public async post<T, B>(path: string, body: B): Promise<ApiResponse<T>> {
    return this.request<T>("POST", path, body);
  }

  private async request<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<ApiResponse<T>> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal
      });

      const text = await response.text();
      const data = text.length > 0 ? (JSON.parse(text) as T) : undefined;

      return {
        ok: response.ok,
        status: response.status,
        data,
        error: response.ok ? undefined : `Request failed with status ${response.status}.`
      };
    } catch (error) {
      if (error instanceof Error) {
        return {
          ok: false,
          status: 0,
          error: error.message
        };
      }

      return {
        ok: false,
        status: 0,
        error: "Unknown API request failure"
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  public async ensureReachable(): Promise<void> {
    const response = await this.get<Record<string, unknown>>("/api/stats");

    if (!response.ok) {
      throw new DashboardUnavailableError(
        "Dashboard API is not reachable.",
        "Start the dashboard service and verify it responds at /api/stats."
      );
    }
  }
}
