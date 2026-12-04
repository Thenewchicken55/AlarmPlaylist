# AGENTS.md — Instructions for All AI Coding Harnesses

> **Applies to:** All subdirectories under `/Users/eliaa/Code/`
> **Tools:** OpenCode, Claude Code, Cursor, Windsurf, and others supporting AGENTS.md

---

## 📋 Core Rules

### 1. Git Commit & Push Standards

**Before every commit:**

- Read changed files to understand context
- Run tests/lint/type-check (`npm test`, `cargo test`, `go test`, etc.)
- Check for secrets, debug code, TODOs
- Stage only relevant files (`git add -p` for precision)

**Commit message format:**

```
<type>(<scope>): <imperative subject under 50 chars>

<body wrapping at 72 chars - what and why, not how>

Refs: #<issue-number>
```

Types: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `chore`, `build`, `ci`

**Before pushing:**

- `git pull --rebase` to get latest
- Resolve conflicts locally
- Verify CI would pass
- Push to feature branch (never force-push to main)

---

### 2. User Questioning Protocol (MANDATORY)

**Ask before proceeding when:**

- Requirements are ambiguous or underspecified
- Multiple valid implementation approaches exist
- Making architectural decisions (state mgmt, API design, DB schema)
- You're assuming user intent (e.g., "I'll use X library")
- Performing destructive operations (deletes, migrations, force pushes)
- Adding dependencies or changing build config

**How to ask:**

```
I have a few options for [topic]:

1. **[Option 1]** — Brief description
   - Pros: ...
   - Cons: ...

2. **[Option 2]** — Brief description
   - Pros: ...
   - Cons: ...

Which do you prefer, or is there another approach?
```

---

### 3. Directory & Repository Hygiene

- `pwd` and `git status` before any git operations
- Use absolute paths in commands
- Never assume repo root — verify with `git rev-parse --show-toplevel`
- Check `.gitignore` before adding new file types

---

### 4. Coding Standards (Language-Agnostic)

| Principle                  | Application                                   |
| -------------------------- | --------------------------------------------- |
| **Read before write**      | Always Read target files first                |
| **Minimal changes**        | Smallest diff that solves the problem         |
| **Existing patterns**      | Match the codebase's style, naming, structure |
| **No dead code**           | Remove unused imports, vars, functions        |
| **Explicit over implicit** | Clear names, typed params, no magic numbers   |
| **Test behavior**          | Prefer integration/e2e over unit mocks        |

---

### 5. Security & Safety

- **Never commit secrets** — use env vars, secret managers
- **Validate inputs** — sanitize user data, use parameterized queries
- **Least privilege** — minimal permissions in code & CI
- **Ask before:** `rm -rf`, `git push --force`, DB migrations, npm publish

---

### 6. Workflow Integration

**At session start in any `/Users/eliaa/Code/*` directory:**

1. Check `git status`
2. Read relevant `AGENTS.md` / `CLAUDE.md` / `.github/copilot-instructions.md`
3. Review recent commits (`git log --oneline -10`)
4. Apply these standards to all work

---

## 🔧 Tool-Specific Notes

### OpenCode

- Reads `AGENTS.md` (cascading from parent dirs)
- Also reads `.opencode/instructions.md` if present

### Claude Code

- Reads `CLAUDE.md` (per-project or global `~/.claude/CLAUDE.md`)
- **Also reads `AGENTS.md`** — this file works for both

### GitHub Copilot

- Reads `.github/copilot-instructions.md` at repo root
- Consider symlinking or copying this file there per-repo

---

## 📝 Quick Reference Card

| Action           | Command / Check                                    |
| ---------------- | -------------------------------------------------- |
| Repo root        | `git rev-parse --show-toplevel`                    |
| Clean status?    | `git status --short`                               |
| Last 5 commits   | `git log --oneline -5`                             |
| Unpushed commits | `git log @{u}..HEAD --oneline`                     |
| Run tests        | Check `package.json`, `Makefile`, `pyproject.toml` |
| Lint             | Check for `lint`/`check` scripts                   |

---

**Remember:** These rules apply to _every_ coding session in `/Users/eliaa/Code/`. When uncertain — **ask the user**.
