# Plan: AI Accessibility Tool — "Universal Text Accessibility Hub" (phased)

## Context

The repo is a brand-new, unscaffolded hackathon project (`dpsi_techathalon_ai`) containing only the unfilled agent-context template kit (README/CONTEXT/SOUL/RULES/STRUCTURE/WORKFLOWS.md) — no code, no stack decision yet. The challenge brief asks for an AI-powered tool that makes digital content accessible to people with visual, hearing, or cognitive differences, covering one or more of: text-to-audio, auto-captioning, summarization, adaptive content — judged on a **working prototype**, buildable within a **1-hour window**, that a real user could actually navigate.

The user wants all three feature areas (text hub, live captioning, document upload) but agreed the build must be **phased**: a solid MVP first, stretch features layered on only if time remains, since attempting everything at once in 1 hour risks a broken demo. Backend AI calls will use the Gemini Flash API; frontend is a single-page web app (a browser-extension version is out of scope for this session — noted as a future direction only, not built now).

## Who it's for

- **Primary user**: people with cognitive/learning differences (dyslexia, ADHD, low literacy) and low vision who find long-form web text/articles hard to process.
- **Secondary user**: hard-of-hearing users (served by the Phase 2 captioning stretch goal).
- **Current workaround**: fragmented tools — a browser read-aloud extension here, a separate summarizer there, manual font/contrast tweaks, or just giving up on dense content.
- **Why that's bad**: no single tool adapts content on demand (audio + summary + simplified reading level + dyslexia-friendly display) in one place, so users bounce between tools or don't bother.

## Phase 0 — blocking prerequisite (before any scaffolding)

`CONTEXT.md` is still entirely placeholder text, but this repo's own `README.md` fill-order rule calls it non-negotiable and required before other work starts. Skipping it means implementing against an assumed brief instead of the real one — risking a plausible tool that misses an unstated mandatory requirement. So, before running any scaffold command:

1. Populate `CONTEXT.md` with the verbatim challenge brief, the confirmed MVP scope (Phase 1 list below), the explicit cut list, the 1-hour time constraint, the judging criteria as given, and the demo path from this plan.
2. Only then proceed to stack scaffolding.

## MVP scope (Phase 1 — must work for the demo)

**"Universal Text Accessibility Hub"** — paste text in, get it back in three accessible forms, live.

Must have:
1. Text input via paste (textarea) — **not** URL fetching (cut below).
2. **Text-to-Audio**: browser `SpeechSynthesis` reads the active text aloud with play/pause and speed control. No API key needed, instant, reliable.
3. **Content Summarization**: Gemini Flash call → 3–5 bullet summary of the pasted text.
4. **Adaptive Content**: Gemini Flash call → rewrite at a simplified reading level; plus a pure-CSS "Dyslexia-friendly mode" toggle (OpenDyslexic-style font, wider letter/line spacing, high-contrast theme, adjustable font size) that applies to any of the three text panels.
5. Three-panel UI: Original | Summary | Simplified, each with its own "🔊 Listen" button.
6. **API abuse boundary** on both Gemini route handlers (required, not optional — see below).
7. **Failure/degraded-dependency contract** on both Gemini calls (required, not optional — see below).

Explicitly NOT doing in Phase 1:
- URL fetching (CORS issues eat time under a 1-hour budget)
- File/PDF upload
- Real-time audio/video captioning
- Login/persistence/database — Next.js API routes are used only as a thin proxy to Gemini, no backend state

## API abuse boundary (required for both `/api/summarize` and `/api/simplify`)

The Gemini routes are public Next.js Route Handlers with no auth or persistence layer, so without limits any client — or an automated one — can run up unbounded Gemini cost or take the demo down. Keeping `GEMINI_API_KEY` server-side stops key disclosure but does **not** stop proxy abuse, so each route must:

- Reject request bodies over a fixed size cap (e.g. 8 KB of text) with a `413`.
- Validate the payload shape (non-empty string field, correct content type) and reject anything else with a `400` before calling Gemini.
- Apply a simple in-memory per-IP rate limit (e.g. a token bucket capped around 10 requests/minute) — sufficient for a local/demo deployment, called out in code as not production-grade.
- Enforce a hard timeout on the Gemini call (e.g. 10s) and return a `504`-style JSON error on expiry, rather than hanging the request.
- This app is assumed to run locally for the demo (`pnpm dev`) rather than be deployed publicly; if it is deployed publicly, this in-memory limiter is not sufficient and must be swapped for a real rate-limiting layer before doing so.

## Failure / degraded-dependency contract (required for both Gemini calls)

Summarize and Simplify are independent Gemini calls with no defined behavior today for timeout, retry, or partial failure — a single quota error or malformed response could leave a panel spinning or blank with no way to recover, which is exactly the kind of thing that breaks a live demo. So:

- Each of the three panels (Original / Summary / Simplified) has its own independent loading, error, and success state — a failure in one never blocks or clears another.
- No unbounded retries: on failure, show an inline error message in that panel with a manual "Retry" button — no automatic retry loop.
- The client-side fetch for each panel has its own timeout (matching the route's ~10s server timeout) and is cancelled/ignored if the user edits the input text before it resolves.
- The original pasted text is never cleared or overwritten by a failed Summarize/Simplify call.
- API routes always return a well-formed JSON error body (`{ error: string }`) on failure so the client never has to guess at an unparseable response.

## Stretch phases (build only if Phase 1 is fully working and demoable)

**Phase 2 — Auto-Captioning**: upload a short audio/video clip (or mic recording) → send audio to Gemini (multimodal audio input) for transcription → display captions; reuse the Phase 1 simplification call for a "simplified captions" toggle.

**Phase 3 — Document upload**: add `.txt`/`.pdf` upload, extract text client-side with `pdfjs-dist`, and feed the extracted text straight into the existing Phase 1 pipeline (summarize/simplify/listen) — cheap to add since it reuses Phase 1 entirely, no new AI logic.

## Stack

- Next.js (App Router) + TypeScript, package manager **pnpm**
- Tailwind CSS for fast, accessible styling (large tap targets, visible focus states, semantic HTML/ARIA labels — judges will actually navigate it)
- `@google/genai` SDK for Gemini Flash calls (summarize / simplify / transcribe). Call it from a Next.js Route Handler (`app/api/*`) rather than the client, so `GEMINI_API_KEY` stays server-side and isn't exposed in the browser bundle
- Browser `SpeechSynthesis` API for text-to-audio (no key required, runs client-side)
- `pdfjs-dist` only if Phase 3 is reached

## Files to create/modify

- `CONTEXT.md` — **Phase 0, blocking**: fill in problem statement, "what we're building" one-liner, who it's for, MVP scope, constraints, and the demo path below (per the repo's own fill-order convention in `README.md`)
- `STRUCTURE.md` — fill in the folder map and naming convention once scaffolded
- Scaffold via `pnpm create next-app@latest . --typescript --tailwind --app`, then `pnpm add @google/genai`
- `app/page.tsx` — top-level layout: input textarea, action buttons, three-panel output (each with independent loading/error/retry state), dyslexia-mode toggle
- `app/api/summarize/route.ts` — Route Handler calling Gemini Flash to summarize posted text; implements the size cap, validation, rate limit, and timeout from the API abuse boundary above
- `app/api/simplify/route.ts` — Route Handler calling Gemini Flash to rewrite posted text at a simplified reading level; same abuse-boundary controls
- `lib/rateLimit.ts` — small in-memory per-IP token-bucket helper shared by both route handlers
- `lib/gemini.ts` — thin server-side wrapper around `@google/genai` client used by the route handlers, plus (Phase 2) `transcribe(audioBlob)`
- `lib/speech.ts` — client-side wrapper around `window.speechSynthesis` for play/pause/rate control
- `components/TextPanel.tsx` — reusable panel (heading, text body, Listen button, loading/error/retry UI) used for Original/Summary/Simplified
- `.env.local` (gitignored) — `GEMINI_API_KEY`
- Phase 2/3 additions only if time remains: `app/api/transcribe/route.ts`, `components/CaptionUpload.tsx`, `components/DocUpload.tsx`

## Demo path (for judges)

1. Paste a dense paragraph (news article / terms-of-service snippet) into the input box.
2. Click **Summarize** → 3-bullet summary appears.
3. Click **Simplify** → easier-reading-level rewrite appears side-by-side.
4. Click **🔊 Listen** on any panel → natural browser TTS reads it aloud with pause/speed control.
5. Toggle **Dyslexia-friendly mode** → all panels re-render with accessible font, spacing, and high-contrast theme.
6. *(If Phase 2 reached)* Upload a short audio clip → captions appear, toggle "simplified captions."

## Verification

- Run `pnpm dev`, open the app in browser.
- Paste a real paragraph of text, confirm Summarize and Simplify each return distinct, sensible Gemini output (not placeholder/echoed text).
- Confirm Listen buttons actually speak the correct panel's text and pause/resume works.
- Toggle dyslexia mode and confirm font/spacing/contrast visibly change and remain legible (check color contrast isn't broken).
- Tab through the UI with keyboard only to confirm every control is reachable and has a visible focus state (the brief explicitly asks for "a real user could actually navigate").
- If Phase 2/3 are attempted, verify each against its own mini demo path before considering it "done" — don't leave a half-wired upload button in the UI if it doesn't work end-to-end.
- Send a request over the size cap and confirm a `413`; send a malformed body and confirm a `400`; fire >10 requests/min from one client and confirm the rate limit kicks in.
- Temporarily break the Gemini call (bad key or forced error) and confirm: the affected panel shows an inline error + Retry button, the other two panels are unaffected, and the original text is never cleared.
- Edit the input text while a Summarize/Simplify request is in flight and confirm the stale response doesn't clobber the panel.

## Known risks (addressed above) / remaining follow-ups

- `CONTEXT.md` population is now a blocking Phase 0 step (see above) rather than a loose recommendation.
- API abuse boundary and failure contract are now explicit MVP requirements (see above), not just noted risks.
- `STRUCTURE.md` should still be filled with the actual folder map/commands as soon as the stack is scaffolded, so later agent turns aren't guessing at paths.
- `RULES.md` has an unset risky-work file-count threshold (`[N]`) — worth setting or removing before relying on that gate.
