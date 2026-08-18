"use client";

import { useCallback, useRef, useState } from "react";
import TextPanel, { PanelStatus } from "@/components/TextPanel";
import CaptionUpload from "@/components/CaptionUpload";

// Gemini (25s) + a possible Grok fallback attempt (20s) can chain up to ~45s.
const FETCH_TIMEOUT_MS = 50_000;

type PanelKey = "summary" | "simplified";

type PanelState = {
  text: string;
  status: PanelStatus;
  error: string | null;
};

const initialPanelState: PanelState = { text: "", status: "idle", error: null };

async function callApi(endpoint: string, text: string, signal: AbortSignal): Promise<string> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal,
  });
  const body = await res.json().catch(() => ({ error: "Unexpected response from server" }));
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body.result as string;
}

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [dyslexiaMode, setDyslexiaMode] = useState(false);
  const [panels, setPanels] = useState<Record<PanelKey, PanelState>>({
    summary: initialPanelState,
    simplified: initialPanelState,
  });

  const controllers = useRef<Record<PanelKey, AbortController | null>>({
    summary: null,
    simplified: null,
  });

  const runRequest = useCallback((key: PanelKey, endpoint: string) => {
    controllers.current[key]?.abort();
    const controller = new AbortController();
    controllers.current[key] = controller;
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    setPanels((prev) => ({ ...prev, [key]: { ...prev[key], status: "loading", error: null } }));

    callApi(endpoint, inputText, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setPanels((prev) => ({ ...prev, [key]: { text: result, status: "success", error: null } }));
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setPanels((prev) => ({
          ...prev,
          [key]: { ...prev[key], status: "error", error: err.message ?? "Request failed" },
        }));
      })
      .finally(() => clearTimeout(timeout));
  }, [inputText]);

  const handleInputChange = (value: string) => {
    setInputText(value);
    controllers.current.summary?.abort();
    controllers.current.simplified?.abort();
  };

  const canRun = inputText.trim().length > 0;

  return (
    <div className={dyslexiaMode ? "dyslexia-mode min-h-screen" : "min-h-screen"}>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold sm:text-3xl">Universal Text Accessibility Hub</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Paste text below and get it back as audio, a summary, and a simplified rewrite.
          </p>
        </header>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={dyslexiaMode}
              onChange={(e) => setDyslexiaMode(e.target.checked)}
              className="h-5 w-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            />
            Dyslexia-friendly mode
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="input-text" className="text-sm font-medium">
            Your text
          </label>
          <textarea
            id="input-text"
            value={inputText}
            onChange={(e) => handleInputChange(e.target.value)}
            rows={8}
            placeholder="Paste a paragraph, article, or terms-of-service snippet here…"
            className="w-full rounded-xl border border-neutral-400 bg-white p-3 text-base leading-relaxed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-neutral-700 dark:bg-neutral-900"
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!canRun}
              onClick={() => runRequest("summary", "/api/summarize")}
              className="rounded-lg bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-white dark:text-neutral-900"
            >
              Summarize
            </button>
            <button
              type="button"
              disabled={!canRun}
              onClick={() => runRequest("simplified", "/api/simplify")}
              className="rounded-lg bg-neutral-900 px-4 py-2 font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-white dark:text-neutral-900"
            >
              Simplify
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <TextPanel
            title="Original"
            text={inputText}
            status="idle"
            error={null}
            emptyHint="Paste text above to get started."
          />
          <TextPanel
            title="Summary"
            text={panels.summary.text}
            status={panels.summary.status}
            error={panels.summary.error}
            onRetryAction={() => runRequest("summary", "/api/summarize")}
            emptyHint="Click Summarize to generate a bullet summary."
          />
          <TextPanel
            title="Simplified"
            text={panels.simplified.text}
            status={panels.simplified.status}
            error={panels.simplified.error}
            onRetryAction={() => runRequest("simplified", "/api/simplify")}
            emptyHint="Click Simplify to generate an easier-reading rewrite."
          />
        </div>

        <CaptionUpload />
      </main>
    </div>
  );
}
