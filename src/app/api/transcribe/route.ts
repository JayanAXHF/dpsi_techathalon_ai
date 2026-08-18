import { NextResponse } from "next/server";
import { guardAudioRequest } from "@/lib/apiGuard";
import { transcribe, GeminiTimeoutError } from "@/lib/gemini";

export async function POST(req: Request) {
  const guard = await guardAudioRequest(req);
  if ("error" in guard) return guard.error;

  try {
    const buffer = await guard.file.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const result = await transcribe(base64, guard.file.type);
    return NextResponse.json({ result });
  } catch (err) {
    if (err instanceof GeminiTimeoutError) {
      return NextResponse.json({ error: "Gemini request timed out" }, { status: 504 });
    }
    return NextResponse.json({ error: "Failed to transcribe audio" }, { status: 502 });
  }
}
