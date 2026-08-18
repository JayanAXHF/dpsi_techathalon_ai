# STRUCTURE.md

## Map

```
[ROOT]/
├── README.md, CONTEXT.md, SOUL.md, RULES.md, STRUCTURE.md, WORKFLOWS.md, PLAN.md
├── src/
│   ├── app/              → Next.js App Router pages + API routes
│   │   ├── page.tsx      → main UI: input, three panels, dyslexia toggle
│   │   ├── layout.tsx    → root layout, fonts, metadata
│   │   ├── globals.css   → Tailwind import + dyslexia-mode styles
│   │   └── api/
│   │       ├── summarize/route.ts  → POST, Gemini summarize proxy (Grok fallback on failure)
│   │       ├── simplify/route.ts   → POST, Gemini simplify proxy (Grok fallback on failure)
│   │       ├── transcribe/route.ts → POST, Gemini multimodal audio transcription (Phase 2)
│   │       └── tts/route.ts        → POST, Sarvam text-to-speech proxy
│   ├── components/
│   │   ├── TextPanel.tsx     → reusable panel (heading, Listen button, loading/error/retry)
│   │   └── CaptionUpload.tsx → Phase 2: audio/video upload, captions, simplified-captions toggle
│   └── lib/
│       ├── gemini.ts      → server-side @google/genai wrapper (summarize, simplify, transcribe)
│       ├── grok.ts        → server-side xAI Grok wrapper, fallback for summarize/simplify
│       ├── sarvam.ts      → server-side Sarvam TTS wrapper
│       ├── prompts.ts     → shared prompt strings used by both gemini.ts and grok.ts
│       ├── aiFallback.ts  → withFallback(primary, fallback) — one deterministic fallback attempt
│       ├── apiGuard.ts    → shared request validation + rate-limit gate for API routes (text + audio)
│       ├── rateLimit.ts   → in-memory shared token bucket (demo-grade only, see below)
│       └── speech.ts      → client-side TTS: Sarvam fetch helper + window.speechSynthesis fallback
├── public/               → static assets (default Next.js icons, unused)
└── .env.local            → GEMINI_API_KEY, SARVAM_API_KEY, XAI_API_KEY, TRUST_PROXY_HEADERS (gitignored)
```

## Placement rules

- New API routes go in `src/app/api/<name>/route.ts`.
- Shared server/client logic goes in `src/lib/`, not inline in components.
- Reusable UI goes in `src/components/`; page-specific composition stays in `src/app/page.tsx`.
- Do not create a new top-level folder without asking.
- Do not add a database, auth, or persistence layer — out of scope per `CONTEXT.md`.

## Naming

- Files: kebab-case for routes/lib (`route.ts` fixed by Next.js convention), PascalCase for components (`TextPanel.tsx`).
- Components: PascalCase, one per file, default export.
- Import alias: `@/*` → `./src/*`.

## Environment

- Runtime / package manager: Node.js + pnpm
- Run dev: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm exec eslint .`
- Env vars needed: `GEMINI_API_KEY`, `SARVAM_API_KEY` (optional — TTS falls back to browser SpeechSynthesis if unset/failing), `XAI_API_KEY` (optional — Grok fallback for summarize/simplify), `TRUST_PROXY_HEADERS` (optional — see below)

## Where things actually are

- Entry point: `src/app/page.tsx`
- Routing: Next.js App Router (`src/app/**/route.ts`, `src/app/page.tsx`)
- Global state: none — local `useState` in `page.tsx`, no store/DB
- Styling / theme: Tailwind CSS v4 (`src/app/globals.css`), dyslexia-mode class toggled on root div
- API abuse controls: `src/lib/apiGuard.ts` + `src/lib/rateLimit.ts`, used by all four route handlers
- Rate-limit key: a single shared bucket unless `TRUST_PROXY_HEADERS=1` (only set that when deployed behind a proxy that overwrites `X-Forwarded-For` — otherwise the header is client-suppliable and trusting it lets an attacker mint unlimited fresh quotas)
- AI provider fallback: `summarize`/`simplify` try Gemini first, then Grok once via `src/lib/aiFallback.ts`; `tts` tries Sarvam only, client falls back to browser TTS on any failure
