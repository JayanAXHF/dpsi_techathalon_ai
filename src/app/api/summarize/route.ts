import { NextResponse } from "next/server";
import { guardTextRequest } from "@/lib/apiGuard";
import { summarize, GeminiTimeoutError } from "@/lib/gemini";
import { summarizeGrok } from "@/lib/grok";
import { withFallback } from "@/lib/aiFallback";

export async function POST(req: Request) {
  const guard = await guardTextRequest(req);
  if ("error" in guard) return guard.error;

  try {
    const result = await withFallback(
      () => summarize(guard.text),
      () => summarizeGrok(guard.text)
    );
    return NextResponse.json({ result });
  } catch (err) {
    if (err instanceof GeminiTimeoutError) {
      return NextResponse.json({ error: "Gemini request timed out" }, { status: 504 });
    }
    return NextResponse.json({ error: "Failed to summarize text" }, { status: 502 });
  }
}
