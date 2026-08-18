# CONTEXT.md

> Fill this first. Everything else is optional until this is done.

## The problem statement

Build an AI-powered tool that makes digital content accessible to people with
visual, hearing, or cognitive differences. Cover one or more of: text-to-audio,
auto-captioning, summarization, adaptive content. Judged on a **working
prototype**, buildable within a **1-hour window**, that a real user could
actually navigate.

## What we're building

"Universal Text Accessibility Hub" — a single-page web app where a user pastes
text and instantly gets it back as audio (text-to-speech), a bullet-point
summary, and a simplified-reading-level rewrite, plus a dyslexia-friendly
display mode — so people with cognitive/learning differences or low vision can
consume dense text in whichever form works for them, all in one place.

## Who it's for

- Primary user: people with cognitive/learning differences (dyslexia, ADHD,
  low literacy) and low vision who find long-form web text/articles hard to
  process.
- Secondary user: hard-of-hearing users (served by the Phase 2 captioning
  stretch goal, not in MVP).
- What they're doing right now instead: bouncing between fragmented tools — a
  browser read-aloud extension here, a separate summarizer there, manual
  font/contrast tweaks — or just giving up on dense content.
- Why that's bad: no single tool adapts content on demand (audio + summary +
  simplified reading level + dyslexia-friendly display) in one place.

## MVP scope — what "done" means

Must have (demo fails without these):
- Paste-text input (textarea) — no URL fetching.
- Text-to-Audio via browser `SpeechSynthesis` (play/pause/speed), no API key.
- Content Summarization via Gemini Flash → 3–5 bullet summary.
- Adaptive Content via Gemini Flash → simplified-reading-level rewrite.
- Dyslexia-friendly mode toggle (accessible font, spacing, high-contrast)
  applying to any of the three text panels.
- Three-panel UI: Original | Summary | Simplified, each with its own
  "🔊 Listen" button and independent loading/error/retry state.
- API abuse boundary (size cap, validation, rate limit, timeout) on both
  Gemini route handlers.
- Failure/degraded-dependency contract on both Gemini calls (inline error +
  manual retry, no auto-retry loop, original text never clobbered).

Explicitly NOT doing (Phase 1):
- URL fetching (CORS eats time under a 1-hour budget).
- File/PDF upload (Phase 3 stretch only).
- Real-time audio/video captioning (Phase 2 stretch only).
- Login/persistence/database — API routes are a thin stateless proxy to
  Gemini only.
- Browser-extension packaging (future direction only, not built this
  session).

> Keep the cut list honest and visible. Under time pressure the failure mode
> is silent scope creep, and the agent will happily build whatever you
> mention.

## Constraints

- Time remaining: 1-hour build window (hackathon framing); implementation may
  span more wall-clock time this session, but scope stays fixed to the MVP
  above.
- Stack: Next.js (App Router) + TypeScript, pnpm, Tailwind CSS, `@google/genai`
  (Gemini Flash) via Next.js Route Handlers, browser `SpeechSynthesis` API.
  `pdfjs-dist` only if Phase 3 is reached.
- Judging criteria: working prototype in 1 hour; a real user must be able to
  actually navigate it (keyboard access, visible focus states, semantic
  HTML/ARIA).
- Hard requirements from the brief: must use AI (Gemini Flash) for at least
  one of text-to-audio / captioning / summarization / adaptive content — this
  build covers summarization, adaptive content, and text-to-audio.

## Demo path

The exact click-through we show the judges:
1. Paste a dense paragraph (news article / terms-of-service snippet) into the
   input box.
2. Click **Summarize** → 3-bullet summary appears.
3. Click **Simplify** → easier-reading-level rewrite appears side-by-side.
4. Click **🔊 Listen** on any panel → browser TTS reads it aloud with
   pause/speed control.
5. Toggle **Dyslexia-friendly mode** → all panels re-render with accessible
   font, spacing, and high-contrast theme.
6. *(If Phase 2 reached)* Upload a short audio clip → captions appear, toggle
   "simplified captions."

> If a feature isn't on this path, it isn't a priority.

## Open questions

- None blocking — Phase 2 (captioning) and Phase 3 (document upload) are
  explicit stretch goals, only attempted if Phase 1 is fully working and
  demoable first.

## Team

- Solo build this session (agent-assisted).
