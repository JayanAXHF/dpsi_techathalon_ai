export type SpeechState = "idle" | "speaking" | "paused";

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(
  text: string,
  rate: number,
  onEnd: () => void
): SpeechSynthesisUtterance | null {
  if (!isSpeechSupported()) return null;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function pauseSpeech(): void {
  if (isSpeechSupported()) window.speechSynthesis.pause();
}

export function resumeSpeech(): void {
  if (isSpeechSupported()) window.speechSynthesis.resume();
}

export function stopSpeech(): void {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}

/**
 * Try server-side Sarvam TTS first; returns a playable data: URL, or null if
 * the endpoint isn't configured/available so the caller can fall back to
 * browser SpeechSynthesis.
 */
export async function fetchServerAudio(text: string): Promise<string | null> {
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data.audio !== "string") return null;
    return `data:${data.mimeType ?? "audio/wav"};base64,${data.audio}`;
  } catch {
    return null;
  }
}
