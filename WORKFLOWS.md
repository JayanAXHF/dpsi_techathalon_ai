# WORKFLOWS.md

Repeatable procedures. Fill these as they emerge — an empty workflows file on
hour one is correct. Add one the second time you explain the same sequence.

## Template

### [WORKFLOW NAME]

**Trigger:** [when this runs — "when I say X", "before every demo", "on new feature"]

**Steps:**
1. [STEP]
2. [STEP]
3. [STEP]

**Done when:** [OBSERVABLE CONDITION — not "it works", something you can check]

**Gotchas:** [WHAT BROKE LAST TIME]

---

## Likely candidates for a competition build

Delete the ones you don't use.

### New feature

**Trigger:** [when I ask for a feature that's on the must-have list]

**Steps:**
1. Check it against the MVP scope and cut list in `CONTEXT.md`. Flag conflicts.
2. [SCAFFOLD STEP]
3. [WIRE-UP STEP]
4. [VERIFY STEP — what I click to confirm it works]

**Done when:** [CONDITION]

### Pre-demo check

**Trigger:** [before showing anything to judges]

**Steps:**
1. Walk the demo path in `CONTEXT.md` end to end.
2. [CHECK CONSOLE / NETWORK / EMPTY STATES]
3. [SEED DATA STATE — what the app should look like on load]
4. List anything broken on that path. Nothing off the path matters.

**Done when:** [CONDITION]

### Handoff / context reload

**Trigger:** [new chat session, or a teammate takes over]

**Steps:**
1. Read all files in [CONTEXT FOLDER].
2. State what you understand the current state to be, in three lines.
3. Ask about anything that looks stale before touching code.

**Done when:** [CONDITION]
