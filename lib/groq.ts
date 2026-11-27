const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

const MODELS = [
  ...new Set(
    [
      process.env.GROQ_MODEL?.trim(),
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
    ].filter(Boolean),
  ),
] as string[];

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

function friendlyError(message: string, status: number): string {
  if (status === 429) {
    return "The analysis service is busy right now. Please try again shortly.";
  }
  if (status === 401) {
    return "The analysis service is not configured correctly. Please contact support.";
  }
  if (/model/i.test(message)) {
    return "The selected analysis model is unavailable. Please try again.";
  }
  return message || "The analysis could not be completed.";
}

type CompletionOptions = {
  response_format?: Record<string, unknown>;
  max_completion_tokens?: number;
};

async function complete(
  messages: ChatMessage[],
  options: CompletionOptions = {},
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new AnalysisError(
      "AI analysis is not configured yet. Please contact support.",
      500,
    );
  }

  let lastError = "The analysis could not be completed.";
  let lastStatus = 502;

  for (const model of MODELS) {
    let response: Response;
    try {
      response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
          max_completion_tokens: options.max_completion_tokens ?? 4000,
          reasoning_effort: "low",
          include_reasoning: false,
          ...(options.response_format
            ? { response_format: options.response_format }
            : {}),
        }),
        signal: AbortSignal.timeout(50_000),
      });
    } catch (error) {
      if (error instanceof Error && error.name === "TimeoutError") {
        throw new AnalysisError(
          "Analysis took too long. Please try a shorter document.",
          500,
        );
      }
      throw new AnalysisError(
        "Unable to reach the analysis service. Please try again.",
        502,
      );
    }

    if (response.ok) {
      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = data?.choices?.[0]?.message?.content;
      if (!content) throw new AnalysisError("Empty analysis response.");
      return content;
    }

    lastStatus = response.status;
    try {
      const upstream = (await response.json()) as { error?: { message?: string } };
      lastError = upstream?.error?.message || `Request failed (${response.status}).`;
    } catch {
      lastError = `Request failed (${response.status}).`;
    }

    const modelIssue = /model|does not exist|access|permission|not found/i.test(lastError);
    if (!modelIssue) break;
  }

  throw new AnalysisError(friendlyError(lastError, lastStatus), lastStatus);
}

export async function callJson<T>(
  messages: ChatMessage[],
  schema: Record<string, unknown>,
  name: string,
): Promise<T> {
  const content = await complete(messages, {
    response_format: {
      type: "json_schema",
      json_schema: { name, strict: true, schema },
    },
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
  return complete(messages, { max_completion_tokens: 1200 });
}

export function hasApiKey(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}
