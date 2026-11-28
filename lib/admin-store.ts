import "server-only";

const STATE_KEY = "lexbridge:admin:state";

export const ADMIN_KEYS = [
  "GROQ_API_KEY",
  "OPENROUTER_API_KEY",
  "CEREBRAS_API_KEY",
  "OCR_SPACE_API_KEY",
  "CF_ACCOUNT_ID",
  "CF_API_TOKEN",
  "POLLINATIONS_API_KEY",
  "PASSPORT_SECRET",
] as const;

export type LogEntry = {
  id: string;
  at: string;
  ip: string;
  userAgent: string;
  action: string;
  status: number;
  detail: string;
};

export type ContactMessage = {
  id: string;
  at: string;
  name: string;
  email: string;
  message: string;
  ip: string;
  userAgent: string;
};

export type HealthResult = {
  name: string;
  ok: boolean;
  configured: boolean;
  latencyMs?: number;
  error?: string;
  checkedAt: string;
};

export type AdminState = {
  passwordHash?: string;
  keys: Record<string, string>;
  logs: LogEntry[];
  messages: ContactMessage[];
  health: Record<string, HealthResult>;
};

const EMPTY_STATE: AdminState = {
  keys: {},
  logs: [],
  messages: [],
  health: {},
};

declare global {
  // eslint-disable-next-line no-var
  var __lexbridgeAdminState: AdminState | undefined;
}

function redisConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

async function redisGet(): Promise<string | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const response = await fetch(`${url}/get/${encodeURIComponent(STATE_KEY)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Redis read failed (${response.status})`);
  const data = (await response.json()) as { result?: string | null };
  return data.result ?? null;
}

async function redisSet(value: string): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([["SET", STATE_KEY, value]]),
  });
  if (!response.ok) throw new Error(`Redis write failed (${response.status})`);
}

export async function readState(): Promise<AdminState> {
  if (redisConfigured()) {
    try {
      const raw = await redisGet();
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AdminState>;
        return {
          ...EMPTY_STATE,
          ...parsed,
          keys: parsed.keys ?? {},
          logs: parsed.logs ?? [],
          messages: parsed.messages ?? [],
          health: parsed.health ?? {},
        };
      }
    } catch {
      // Fall through to in-memory state if Redis is unreachable.
    }
  }
  return globalThis.__lexbridgeAdminState ?? EMPTY_STATE;
}

export async function writeState(state: AdminState): Promise<void> {
  const trimmed: AdminState = {
    ...state,
    logs: state.logs.slice(0, 300),
    messages: state.messages.slice(0, 100),
  };
  globalThis.__lexbridgeAdminState = trimmed;
  if (redisConfigured()) {
    try {
      await redisSet(JSON.stringify(trimmed));
    } catch {
      // Keep working with in-memory state; the UI shows a warning elsewhere.
    }
  }
}

export async function updateState(
  mutator: (state: AdminState) => void | Promise<void>,
): Promise<AdminState> {
  const state = await readState();
  const copy: AdminState = {
    ...state,
    keys: { ...state.keys },
    logs: [...state.logs],
    messages: [...state.messages],
    health: { ...state.health },
  };
  await mutator(copy);
  await writeState(copy);
  return copy;
}

export function storageMode(): "redis" | "memory" {
  return redisConfigured() ? "redis" : "memory";
}

export async function effectiveKey(name: string): Promise<string> {
  const state = await readState();
  return state.keys[name] || process.env[name] || "";
}

export function maskSecret(value: string): string {
  if (!value) return "";
  if (value.length <= 8) return "•".repeat(value.length);
  return `${value.slice(0, 4)}••••${value.slice(-4)}`;
}

export async function logEvent(event: Omit<LogEntry, "id" | "at">): Promise<void> {
  try {
    await updateState((state) => {
      state.logs.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        at: new Date().toISOString(),
        ...event,
      });
      state.logs = state.logs.slice(0, 300);
    });
  } catch {
    // Logging must never break a user-facing request.
  }
}

export function requestContext(request: Request): { ip: string; userAgent: string } {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = request.headers.get("user-agent")?.slice(0, 180) || "unknown";
  return { ip, userAgent };
}
