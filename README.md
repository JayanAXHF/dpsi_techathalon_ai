# Agent Context Files — Index

Drop this folder into the repo root. Point the agent at it on first message:
> "Read README.md, CONTEXT.md, SOUL.md, RULES.md, STRUCTURE.md, WORKFLOWS.md before doing anything."

## Fill order (competition day)

Do them in this order. Stop when the agent has enough to be useful — you can fill
the rest while it works.

| # | File | Time | Fill when |
|---|------|------|-----------|
| 1 | `CONTEXT.md` | ~5 min | Immediately after the problem statement drops. Non-negotiable. |
| 2 | `STRUCTURE.md` | ~2 min | As soon as you've picked a stack and scaffolded. |
| 3 | `RULES.md` | ~1 min | Mostly pre-filled. Skim, adjust the gates. |
| 4 | `SOUL.md` | ~2 min | Mostly pre-filled. Set the name + lane. |
| 5 | `WORKFLOWS.md` | later | Fill as workflows emerge. Fine to leave empty at start. |

## Convention

- `[SQUARE BRACKETS]` = a blank you must fill.
- `<!-- commented blocks -->` = optional rules. Uncomment to activate.
- Anything you delete, delete completely — a half-filled line is worse than no line.

## Honest note on scope

These files hold *context*, not competence. They stop the agent re-asking what
you're building and writing files into the wrong folder. They do not make it
choose a better architecture. Don't spend competition minutes polishing prose here.

## Development

This is a [Next.js](https://nextjs.org) app bootstrapped with `create-next-app`,
using pnpm. See `STRUCTURE.md` for the project layout.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Set `GEMINI_API_KEY` in
`.env.local` before using the Summarize/Simplify features.
