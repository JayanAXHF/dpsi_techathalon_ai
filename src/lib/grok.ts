import { simplifyPrompt, summarizePrompt } from "./prompts";

const XAI_CHAT_URL = "https://api.x.ai/v1/chat/completions";
const MODEL = "grok-4-fast";
const TIMEOUT_MS = 20_000;

export class GrokTimeoutError extends Error {
  constructor() {
    super("Grok request timed out");
    this.name = "GrokTimeoutError";
  }
}

async function chatCompletion(prompt: string): Promise<string> {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) throw new Error("XAI_API_KEY is not set");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(XAI_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`Grok API error (${res.status})`);

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== "string" || text.trim().length === 0) {
      throw new Error("Grok returned an empty response");
    }
    return text.trim();
  } catch (err) {
    if (controller.signal.aborted) throw new GrokTimeoutError();
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export function summarizeGrok(text: string): Promise<string> {
  return chatCompletion(summarizePrompt(text));
}

export function simplifyGrok(text: string): Promise<string> {
  return chatCompletion(simplifyPrompt(text));
}
