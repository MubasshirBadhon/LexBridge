// Provider-agnostic AI client. The original Groq-only module now tries several
// free, no-card OpenAI-compatible providers in order and falls back automatically.

import { readState } from "./admin-store";

type Provider = {
  name: string;
  endpoint: string;
  key: string;
  model: string;
  strictSchema: boolean;
  extras: Record<string, unknown>;
};

export type ChatMessage = {
  role: "user" | "system" | "assistant";
  content: string;
};

export class AnalysisError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "AnalysisError";
    this.status = status;
  }
}

async function getProviders(): Promise<Provider[]> {
  const state = await readState();
  const pick = (name: string) => state.keys[name] || process.env[name] || "";
  const configured: Provider[] = [
    {
      name: "Groq",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      key: pick("GROQ_API_KEY"),
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      strictSchema: true,
      extras: { reasoning_effort: "low", include_reasoning: false },
    },
    {
      name: "OpenRouter",
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      key: pick("OPENROUTER_API_KEY"),
      model: process.env.OPENROUTER_MODEL || "openai/gpt-oss-120b:free",
      strictSchema: false,
      extras: {},
    },
    {
      name: "Cerebras",
      endpoint: "https://api.cerebras.ai/v1/chat/completions",
      key: pick("CEREBRAS_API_KEY"),
      model: process.env.CEREBRAS_MODEL || "gpt-oss-120b",
      strictSchema: false,
      extras: {},
    },
  ];

  return configured.filter((provider) => provider.key.length > 0);
}

function friendlyError(message: string, status: number): string {
  if (status === 429) {
    return "All free analysis providers are busy right now. Please try again shortly.";
  }
  if (status === 401) {
    return "The analysis providers are not configured correctly. Please contact support.";
  }
  if (/model/i.test(message)) {
    return "No available analysis model could handle this request. Please try again.";
  }
  return message || "The analysis could not be completed.";
}

type CompletionOptions = {
  jsonSchema?: { name: string; schema: Record<string, unknown> };
  maxTokens?: number;
};

async function requestOnce(
  provider: Provider,
  messages: ChatMessage[],
  options: CompletionOptions,
  useResponseFormat: boolean,
): Promise<{ content?: string; error?: string; status: number; modelIssue: boolean }> {
  const tokenKey = provider.name === "Groq" ? "max_completion_tokens" : "max_tokens";
  const body: Record<string, unknown> = {
    model: provider.model,
    messages,
    temperature: 0.4,
    [tokenKey]: options.maxTokens ?? 4000,
    ...provider.extras,
  };

  if (useResponseFormat && options.jsonSchema) {
    body.response_format = provider.strictSchema
      ? {
          type: "json_schema",
          json_schema: {
            name: options.jsonSchema.name,
            strict: true,
            schema: options.jsonSchema.schema,
          },
        }
      : { type: "json_object" };
  }

  let response: Response;
  try {
    response = await fetch(provider.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${provider.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(50_000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return {
        error: "Analysis took too long. Please try a shorter document.",
        status: 500,
        modelIssue: false,
      };
    }
    return {
      error: `Unable to reach ${provider.name}.`,
      status: 502,
      modelIssue: true,
    };
  }

  if (response.ok) {
    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      return { error: `${provider.name} returned an empty response.`, status: 502, modelIssue: true };
    }
    return { content, status: 200, modelIssue: false };
  }

  let message = `Request failed (${response.status}).`;
  try {
    const upstream = (await response.json()) as { error?: { message?: string } };
    if (upstream?.error?.message) message = upstream.error.message;
  } catch {
    // Keep the generic message.
  }
  return {
    error: message,
    status: response.status,
    modelIssue: /model|does not exist|access|permission|not found/i.test(message),
  };
}

async function complete(
  messages: ChatMessage[],
  options: CompletionOptions = {},
): Promise<string> {
  const providers = await getProviders();
  if (providers.length === 0) {
    throw new AnalysisError(
      "AI analysis is not configured yet. Please contact support.",
      500,
    );
  }

  let lastError = "The analysis could not be completed.";
  let lastStatus = 502;

  for (const provider of providers) {
    const variants = options.jsonSchema ? [true, false] : [false];

    for (const useResponseFormat of variants) {
      const attempt = await requestOnce(provider, messages, options, useResponseFormat);
      if (attempt.content) return attempt.content;

      lastError = attempt.error || lastError;
      lastStatus = attempt.status;

      if (attempt.modelIssue) break;
      if (useResponseFormat && attempt.status === 400) continue;
      break;
    }
  }

  throw new AnalysisError(friendlyError(lastError, lastStatus), lastStatus);
}

export async function callJson<T>(
  messages: ChatMessage[],
  schema: Record<string, unknown>,
  name: string,
): Promise<T> {
  const content = await complete(messages, {
    jsonSchema: { name, schema },
    maxTokens: 4000,
  });

  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new AnalysisError(
      "The analysis result could not be read. Please try again.",
      500,
    );
  }
}

export async function callText(messages: ChatMessage[]): Promise<string> {
  return complete(messages, { maxTokens: 1200 });
}

export async function hasApiKey(): Promise<boolean> {
  const state = await readState();
  const configured = (name: string) => state.keys[name] || process.env[name] || "";
  return Boolean(
    configured("GROQ_API_KEY") ||
      configured("OPENROUTER_API_KEY") ||
      configured("CEREBRAS_API_KEY"),
  );
}
