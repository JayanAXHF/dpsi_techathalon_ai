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
│   │       ├── summarize/route.ts → POST, Gemini summarize proxy
│   │       └── simplify/route.ts  → POST, Gemini simplify proxy
│   ├── components/
│   │   └── TextPanel.tsx → reusable panel (heading, Listen button, loading/error/retry)
│   └── lib/
│       ├── gemini.ts     → server-side @google/genai wrapper (summarize, simplify)
│       ├── apiGuard.ts   → shared request validation + rate-limit gate for API routes
│       ├── rateLimit.ts  → in-memory per-IP token bucket (demo-grade only)
│       └── speech.ts     → client-side window.speechSynthesis wrapper
├── public/               → static assets (default Next.js icons, unused)
└── .env.local            → GEMINI_API_KEY (gitignored)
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
- Env vars needed: `GEMINI_API_KEY`

## Where things actually are

- Entry point: `src/app/page.tsx`
- Routing: Next.js App Router (`src/app/**/route.ts`, `src/app/page.tsx`)
- Global state: none — local `useState` in `page.tsx`, no store/DB
- Styling / theme: Tailwind CSS v4 (`src/app/globals.css`), dyslexia-mode class toggled on root div
- API abuse controls: `src/lib/apiGuard.ts` + `src/lib/rateLimit.ts`, used by both route handlers
