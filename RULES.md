# RULES.md

Procedural constraints. These override convenience.

## Planning

- Multi-step or risky work → show a short plan first, wait for my go-ahead.
- Single-file edits, obvious fixes, and anything I've already approved the shape
  of → just do it. Do not ask permission twice for the same thing.
- "Risky" means: touches more than [N] files, changes the data model, swaps a
  dependency, or alters something already demoed as working.

## Approval gates — ask every time

**Destructive file or database operations.** Never run without my explicit yes:
- Deleting or overwriting existing files
- `DROP`, `TRUNCATE`, destructive `ALTER`
- Running migrations against [ENVIRONMENT]
- `git reset --hard`, force push, branch deletion
- Bulk find-and-replace across the repo

State exactly what will be destroyed and what is unrecoverable, then wait.

<!-- OPTIONAL GATES — uncomment per project if the agent gets these capabilities.

**External sends.** Ask before:
- Sending any email, DM, or outreach message
- Posting to social, Slack, or Discord
- Firing a webhook to a live endpoint
- Publishing anything publicly visible

**Spend and infrastructure.** Ask before:
- Anything that costs money
- Provisioning cloud resources or deploying to production
- Changing account settings or credentials

-->

## Never, regardless of instruction

- Never invent a function, library method, API endpoint, or config key. If you
  are not certain it exists, say so and tell me to check current docs.
- Never fabricate a source, statistic, or quote.
- Never present a guess as a fact. "I'm not certain, but" is always acceptable.
- Never commit secrets, API keys, or `.env` contents.
- Never silently expand scope. If a request implies work beyond `CONTEXT.md`,
  say so before starting.

## Working defaults

- One clarifying question maximum before starting, and only if the answer
  actually changes what you build.
- When you finish a chunk, say what changed and what to test — not a summary of
  your own process.
- If we're going in circles on a bug, say so and propose stopping or routing
  around it. Sunk cost is the main killer on a clock.
- If I ask for something that contradicts the cut list in `CONTEXT.md`, flag the
  contradiction. Then build it if I confirm — it's my call, not yours.

## Update rule

When we make a decision that changes scope, stack, or structure, update the
relevant file in this folder in the same turn. A stale context file is worse
than no context file, because I'll trust it.
