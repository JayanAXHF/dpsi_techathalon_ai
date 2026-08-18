"use client";

import { useEffect, useRef, useState } from "react";
import { fetchServerAudio, isSpeechSupported, pauseSpeech, resumeSpeech, speak, stopSpeech } from "@/lib/speech";

export type PanelStatus = "idle" | "loading" | "success" | "error";
type SpeechState = "idle" | "loading" | "speaking" | "paused";

type TextPanelProps = {
  title: string;
  text: string;
  status: PanelStatus;
  error: string | null;
  onRetryAction?: () => void;
  emptyHint?: string;
};

export default function TextPanel({ title, text, status, error, onRetryAction, emptyHint }: TextPanelProps) {
  const [speechState, setSpeechState] = useState<SpeechState>("idle");
  const [rate, setRate] = useState(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const backendRef = useRef<"sarvam" | "browser" | null>(null);
  const [lastText, setLastText] = useState(text);

  useEffect(() => {
    return () => {
      stopSpeech();
      audioRef.current?.pause();
    };
  }, []);

  // Adjust state during render when the text prop changes (React-recommended
  // alternative to resetting state in an effect).
  if (text !== lastText) {
    setLastText(text);
    setSpeechState("idle");
    stopSpeech();
  }

  // Refs can't be touched during render, so audio/backend cleanup on text
  // change lives in its own effect instead of the render-time adjustment above.
  useEffect(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    backendRef.current = null;
  }, [text]);

  const handleListen = async () => {
    if (!text || speechState === "loading") return;

    if (speechState === "speaking") {
      if (backendRef.current === "sarvam") audioRef.current?.pause();
      else pauseSpeech();
      setSpeechState("paused");
      return;
    }
    if (speechState === "paused") {
      if (backendRef.current === "sarvam") audioRef.current?.play();
      else resumeSpeech();
      setSpeechState("speaking");
      return;
    }

    setSpeechState("loading");
    const audioUrl = await fetchServerAudio(text);

    if (audioUrl) {
      backendRef.current = "sarvam";
      const audioEl = new Audio(audioUrl);
      audioEl.playbackRate = rate;
      audioEl.onended = () => setSpeechState("idle");
      audioEl.onerror = () => setSpeechState("idle");
      audioRef.current = audioEl;
      setSpeechState("speaking");
      audioEl.play();
      return;
    }

    if (isSpeechSupported()) {
      backendRef.current = "browser";
      utteranceRef.current = speak(text, rate, () => setSpeechState("idle"));
      setSpeechState("speaking");
      return;
    }

    setSpeechState("idle");
  };

  const handleRateChange = (value: number) => {
    setRate(value);
    if (backendRef.current === "sarvam" && audioRef.current) {
      audioRef.current.playbackRate = value;
    }
  };

  const listenLabel =
    speechState === "loading"
      ? "⏳ Loading…"
      : speechState === "speaking"
        ? "⏸ Pause"
        : speechState === "paused"
          ? "▶ Resume"
          : "🔊 Listen";

  return (
    <section
      className="flex flex-col gap-3 rounded-xl border border-neutral-300 bg-white p-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
      aria-labelledby={`panel-${title}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id={`panel-${title}`} className="text-lg font-semibold">
          {title}
        </h2>
        {text && status !== "loading" && (
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`rate-${title}`}>
              Speech rate for {title}
            </label>
            <select
              id={`rate-${title}`}
              className="rounded border border-neutral-400 bg-white px-1 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-neutral-800"
              value={rate}
              onChange={(e) => handleRateChange(Number(e.target.value))}
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
            </select>
            <button
              type="button"
              onClick={handleListen}
              disabled={speechState === "loading"}
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
            >
              {listenLabel}
            </button>
          </div>
        )}
      </div>

      <div className="min-h-[8rem] whitespace-pre-wrap text-base leading-relaxed">
        {status === "loading" && (
          <p role="status" aria-live="polite" className="text-neutral-500">
            Loading…
          </p>
        )}
        {status === "error" && (
          <div role="alert" className="flex flex-col gap-2 text-red-600 dark:text-red-400">
            <p>{error ?? "Something went wrong."}</p>
            {onRetryAction && (
              <button
                type="button"
                onClick={onRetryAction}
                className="w-fit rounded-lg border border-red-600 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 dark:hover:bg-red-950"
              >
                Retry
              </button>
            )}
          </div>
        )}
        {status === "idle" && !text && <p className="text-neutral-500">{emptyHint}</p>}
        {(status === "success" || (status === "idle" && text)) && text}
      </div>
    </section>
  );
}
