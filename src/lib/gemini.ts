import { GoogleGenAI } from "@google/genai";
import { simplifyPrompt, summarizePrompt } from "./prompts";

const MODEL = "gemini-3.6-flash";
const TIMEOUT_MS = 25_000;
const TRANSCRIBE_TIMEOUT_MS = 60_000;

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

export class GeminiTimeoutError extends Error {
  constructor() {
    super("Gemini request timed out");
    this.name = "GeminiTimeoutError";
  }
}

async function generateWithTimeout(
  contents: string | Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
  timeoutMs: number
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await getClient().models.generateContent({
      model: MODEL,
      contents,
      config: { abortSignal: controller.signal },
    });
    const text = response.text;
    if (!text) throw new Error("Gemini returned an empty response");
    return text.trim();
  } catch (err) {
    if (controller.signal.aborted) throw new GeminiTimeoutError();
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export function summarize(text: string): Promise<string> {
  return generateWithTimeout(summarizePrompt(text), TIMEOUT_MS);
}

export function simplify(text: string): Promise<string> {
  return generateWithTimeout(simplifyPrompt(text), TIMEOUT_MS);
}

export function transcribe(audioBase64: string, mimeType: string): Promise<string> {
  return generateWithTimeout(
    [
      {
        text: "Transcribe the speech in this audio/video clip verbatim. Return only the transcript text, no timestamps, no speaker labels, no preamble or closing remarks.",
      },
      { inlineData: { mimeType, data: audioBase64 } },
    ],
    TRANSCRIBE_TIMEOUT_MS
  );
}
