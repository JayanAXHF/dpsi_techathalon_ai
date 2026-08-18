const SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech";
const TIMEOUT_MS = 20_000;
// Sarvam's TTS endpoint caps input length per request; longer panels are
// truncated rather than chunked, keeping this a single round-trip.
const MAX_INPUT_CHARS = 1500;

export type SarvamSpeech = { audioBase64: string; mimeType: string };

export async function synthesizeSpeech(text: string): Promise<SarvamSpeech> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) throw new Error("SARVAM_API_KEY is not set");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(SARVAM_TTS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        text: text.slice(0, MAX_INPUT_CHARS),
        target_language_code: "en-IN",
        speaker: "anushka",
        pace: 1.0,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Sarvam TTS error (${res.status})`);
    }

    const data = await res.json();
    const audioBase64 = data?.audios?.[0];
    if (typeof audioBase64 !== "string" || audioBase64.length === 0) {
      throw new Error("Sarvam TTS returned no audio");
    }
    return { audioBase64, mimeType: "audio/wav" };
  } catch (err) {
    if (controller.signal.aborted) throw new Error("Sarvam TTS request timed out");
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
