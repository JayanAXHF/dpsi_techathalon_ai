"use client";

import { useRef, useState } from "react";
import TextPanel, { PanelStatus } from "@/components/TextPanel";

const FETCH_TIMEOUT_MS = 60_000;

async function postJson(endpoint: string, body: unknown, signal: AbortSignal): Promise<string> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data = await res.json().catch(() => ({ error: "Unexpected response from server" }));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data.result as string;
}

export default function CaptionUpload() {
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [captionStatus, setCaptionStatus] = useState<PanelStatus>("idle");
  const [captionText, setCaptionText] = useState("");
  const [captionError, setCaptionError] = useState<string | null>(null);

  const [simplifiedOn, setSimplifiedOn] = useState(false);
  const [simplifiedStatus, setSimplifiedStatus] = useState<PanelStatus>("idle");
  const [simplifiedText, setSimplifiedText] = useState("");
  const [simplifiedError, setSimplifiedError] = useState<string | null>(null);

  const transcribeController = useRef<AbortController | null>(null);
  const simplifyController = useRef<AbortController | null>(null);

  const runTranscribe = (file: File) => {
    transcribeController.current?.abort();
    const controller = new AbortController();
    transcribeController.current = controller;
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    setCaptionStatus("loading");
    setCaptionError(null);
    setSimplifiedOn(false);
    setSimplifiedText("");
    setSimplifiedStatus("idle");

    const form = new FormData();
    form.append("audio", file);

    fetch("/api/transcribe", { method: "POST", body: form, signal: controller.signal })
      .then(async (res) => {
        const data = await res.json().catch(() => ({ error: "Unexpected response from server" }));
        if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
        if (controller.signal.aborted) return;
        setCaptionText(data.result as string);
        setCaptionStatus("success");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setCaptionStatus("error");
        setCaptionError(err.message ?? "Request failed");
      })
      .finally(() => clearTimeout(timeout));
  };

  const runSimplify = () => {
    simplifyController.current?.abort();
    const controller = new AbortController();
    simplifyController.current = controller;
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    setSimplifiedStatus("loading");
    setSimplifiedError(null);

    postJson("/api/simplify", { text: captionText }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setSimplifiedText(result);
        setSimplifiedStatus("success");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setSimplifiedStatus("error");
        setSimplifiedError(err.message ?? "Request failed");
      })
      .finally(() => clearTimeout(timeout));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCurrentFile(file);
    runTranscribe(file);
  };

  const handleToggleSimplified = () => {
    const next = !simplifiedOn;
    setSimplifiedOn(next);
    if (next && !simplifiedText && simplifiedStatus !== "loading") {
      runSimplify();
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-neutral-300 bg-white p-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Auto-Captioning (Phase 2)</h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Upload a short audio or video clip to generate captions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="caption-upload" className="sr-only">
          Upload audio or video clip
        </label>
        <input
          id="caption-upload"
          type="file"
          accept="audio/*,video/*"
          onChange={handleFileChange}
          className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-900 file:px-4 file:py-2 file:font-medium file:text-white hover:file:bg-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:file:bg-white dark:file:text-neutral-900"
        />
        {currentFile && <span className="text-sm text-neutral-500">{currentFile.name}</span>}
        {captionStatus === "success" && (
          <label className="ml-auto flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={simplifiedOn}
              onChange={handleToggleSimplified}
              className="h-5 w-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            />
            Simplified captions
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TextPanel
          title="Captions"
          text={captionText}
          status={captionStatus}
          error={captionError}
          onRetryAction={currentFile ? () => runTranscribe(currentFile) : undefined}
          emptyHint="Upload a clip above to generate captions."
        />
        {simplifiedOn && (
          <TextPanel
            title="Simplified Captions"
            text={simplifiedText}
            status={simplifiedStatus}
            error={simplifiedError}
            onRetryAction={runSimplify}
            emptyHint="Simplified captions will appear here."
          />
        )}
      </div>
    </section>
  );
}
