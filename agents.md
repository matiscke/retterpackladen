## Project Overview

Personalized Task Manager based on the Getting Things Done (GTD) methodology. This document defines how agents should operate, contribute, and hand off work on this codebase.

---

## Memory File

**The memory file is `MEMORY.md` in the project root. This is the single source of truth for project state.**

Every agent that touches this project **must**:

1. **Read `MEMORY.md` before starting any work**
2. **Update `MEMORY.md` before finishing or handing off**

### What belongs in MEMORY.md

The goal is a file that is **quick to read and always useful** — not a changelog or a diary. Before adding anything, ask: *would a new agent need this to pick up the work?* If no, leave it out.

Keep it updated but keep it trim:
- **Move completed work out** of "In Progress" into "Recently Completed" — and only keep the last few entries there. Don't let it grow forever.
- **Remove resolved blockers** once they're resolved.
- **Key Decisions and Architecture Notes**: Key decisions made and why

If `MEMORY.md` is missing or clearly stale, **stop and fix it before writing any code**.

---

## Git Practices

### Branching

This is a solo project. Keep branching lightweight and pragmatic:

- `main` — stable, working code only. Don't break it.
- Feature branches are encouraged for larger or exploratory changes but not required for small, self-contained work.
- If something feels risky or experimental, use a branch. For small focused progress, committing directly to `main` is fine.

```bash
# for something exploratory or larger
git checkout -b feature/inbox-capture

# for small focused changes, direct commits to main are acceptable
```

### Commit Messages

Follow the **Conventional Commits** spec:

```
<type>(scope): short imperative description

[optional body explaining WHY, not what]

[optional footer: refs, breaking changes]
```

Types:
- `feat` — new feature
- `fix` — bug fix
- `refactor` — restructure without behavior change
- `test` — adding or updating tests
- `chore` — tooling, dependencies, config
- `docs` — documentation only

Examples:

```
feat(inbox): add quick-capture input with keyboard shortcut

fix(next-actions): prevent duplicate context tags on task save

refactor(projects): extract project resolver into separate service

docs(agents): update MEMORY.md with completed inbox feature
```

**Commit small and often.** A commit should represent one logical change. If you find yourself writing "and" in a commit message, split it.

### Tagging / Releases

Tag meaningful milestones so progress is easy to navigate:

```bash
git tag -a v0.1.0 -m "Working inbox capture and clarification flow"
git push origin v0.1.0
```

---

## Agent Workflow — Step by Step

When an agent picks up this project, follow this exact order:

```
1. Read MEMORY.md
2. Read agents.md if needed for orientation
3. Pull latest from main (or current branch)
4. Do the work — commit small and often
5. Write or update tests for what you changed
6. Update MEMORY.md — keep it concise
7. Commit the MEMORY.md update together with the last logical change,
   or as its own commit immediately after
```

Do **not** skip step 1 or step 6.

---

## What NOT to Do

- Do not commit commented-out code — delete it or open a documented issue
- Do not leave `TODO` comments without a corresponding note in `MEMORY.md`
- Do not rename domain terms (see GTD concepts table above)
- Do not break `main` — if something is experimental, branch off
- Do not let `MEMORY.md` grow stale or bloated — a long `MEMORY.md` is as bad as a missing one

---

## Definition of Done

A task is only done when:

- [ ] Feature works as intended
- [ ] Tests written and passing
- [ ] No linting errors
- [ ] `MEMORY.md` updated and committed
