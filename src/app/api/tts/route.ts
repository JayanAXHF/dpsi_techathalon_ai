import { NextResponse } from "next/server";
import { guardTextRequest } from "@/lib/apiGuard";
import { synthesizeSpeech } from "@/lib/sarvam";

export async function POST(req: Request) {
  const guard = await guardTextRequest(req);
  if ("error" in guard) return guard.error;

  try {
    const { audioBase64, mimeType } = await synthesizeSpeech(guard.text);
    return NextResponse.json({ audio: audioBase64, mimeType });
  } catch {
    // Client falls back to browser SpeechSynthesis on any non-200 here.
    return NextResponse.json({ error: "Failed to synthesize speech" }, { status: 502 });
  }
}
