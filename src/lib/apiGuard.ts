import { NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "./rateLimit";

const MAX_BODY_BYTES = 8 * 1024;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15MB — keeps inline base64 payload to Gemini reasonable
const ALLOWED_AUDIO_PREFIXES = ["audio/", "video/"];

/**
 * Reject an oversized body via the Content-Length header before we spend any
 * work reading or parsing it. Content-Length can be absent or wrong (chunked
 * transfer, lying client), so this is a fast-path only — every guard still
 * enforces the real limit after reading the body.
 */
function rejectByDeclaredLength(req: Request, maxBytes: number): NextResponse | null {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    return NextResponse.json({ error: "Request body too large" }, { status: 413 });
  }
  return null;
}

type GuardResult = { text: string } | { error: NextResponse };

export async function guardTextRequest(req: Request): Promise<GuardResult> {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return { error: NextResponse.json({ error: "Content-Type must be application/json" }, { status: 400 }) };
  }

  const lengthError = rejectByDeclaredLength(req, MAX_BODY_BYTES);
  if (lengthError) return { error: lengthError };

  if (!checkRateLimit(getClientKey(req))) {
    return { error: NextResponse.json({ error: "Rate limit exceeded. Try again shortly." }, { status: 429 }) };
  }

  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return { error: NextResponse.json({ error: "Request body too large (max 8KB)" }, { status: 413 }) };
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { error: NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }) };
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("text" in body) ||
    typeof (body as { text: unknown }).text !== "string" ||
    (body as { text: string }).text.trim().length === 0
  ) {
    return { error: NextResponse.json({ error: "Body must be { text: string } with non-empty text" }, { status: 400 }) };
  }

  return { text: (body as { text: string }).text };
}

type AudioGuardResult = { file: File } | { error: NextResponse };

export async function guardAudioRequest(req: Request): Promise<AudioGuardResult> {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return { error: NextResponse.json({ error: "Content-Type must be multipart/form-data" }, { status: 400 }) };
  }

  // Multipart framing adds overhead on top of the file itself; give it some room.
  const lengthError = rejectByDeclaredLength(req, MAX_AUDIO_BYTES + 64 * 1024);
  if (lengthError) return { error: lengthError };

  if (!checkRateLimit(getClientKey(req))) {
    return { error: NextResponse.json({ error: "Rate limit exceeded. Try again shortly." }, { status: 429 }) };
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return { error: NextResponse.json({ error: "Invalid multipart form body" }, { status: 400 }) };
  }

  const file = form.get("audio");
  if (!(file instanceof File) || file.size === 0) {
    return { error: NextResponse.json({ error: "Form must include a non-empty 'audio' file field" }, { status: 400 }) };
  }

  if (!ALLOWED_AUDIO_PREFIXES.some((prefix) => file.type.startsWith(prefix))) {
    return { error: NextResponse.json({ error: "File must be an audio or video clip" }, { status: 400 }) };
  }

  if (file.size > MAX_AUDIO_BYTES) {
    return { error: NextResponse.json({ error: "File too large (max 15MB)" }, { status: 413 }) };
  }

  return { file };
}
