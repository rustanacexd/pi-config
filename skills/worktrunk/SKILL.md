---
name: worktrunk
description: Create, validate, inspect, and tear down git worktrees using Worktrunk (`wt`). Use whenever creating, listing, checking ports/URLs/vars for, running progressive validation hooks in, or removing top-level feature/task worktrees across repositories.
---

# Worktrunk (`wt`)

Use `wt` for all top-level feature, bugfix, and PR worktrees when a repository uses Worktrunk (`.config/wt.toml` or no repo-specific worktree ban).
Leave inner subagent `isolation: "worktree"` handling to `pstack`'s own `agent` tool.

Always pass `--no-cd` and `--format=json` on switch/list/remove commands so output is machine-readable and never triggers shell-integration warnings.

## Agentic Loop Contract

1. **Create worktree** (runs `.config/wt.toml` setup, ignored-file copy, ports, tethered services):
   ```bash
   wt switch --create <branch> --no-cd --format=json
   ```
   - Branch from current HEAD instead of the default branch: add `--base=@`
   - Target a specific repo from anywhere: pass `-C /path/to/repo`
   - Existing branch or GitHub PR:
     ```bash
     wt switch <branch> --no-cd --format=json
     wt switch pr:<number> --no-cd --format=json
     ```

2. **Inspect worktrees, paths, URLs/ports, and live agent markers:**
   ```bash
   wt list --format=json
   ```
   Read per-branch runtime vars (e.g., DB port, Compose project name) when configured:
   ```bash
   wt config state vars list
   wt config state vars get <key>
   ```

3. **Progressive validation (uniform across repos):**
   - **Fast gate before every commit** (lint, format check, typecheck):
     ```bash
     wt hook pre-commit --foreground
     ```
   - **Full gate before PR / merge** (full test suite, build):
     ```bash
     wt hook pre-merge --foreground
     ```
   *(Note: Worktrunk `pre-commit` / `pre-merge` hooks do not run automatically on plain `git commit`, so call them explicitly above.)*

4. **Tear down worktree** (kills tethered services + runs `pre-remove` teardown hooks; blocks until done):
   ```bash
   wt remove <branch> --foreground --format=json
   ```
   - Remove any kept `pstack` subagent worktree (`worktree-agent-<id>`) via `wt remove -D worktree-agent-<id> --foreground --format=json` (never raw `git worktree remove`) so `[pre-remove]` teardown runs.
   - Also terminate stray detached processes whose cwd is under the worktree: add `--reap`
   - Keep the branch while removing the worktree: add `--no-delete-branch`
   - Prune merged worktrees:
     ```bash
     wt step prune --dry-run --format=json
     wt step prune --foreground --format=json
     ```

## Safety Rules

1. **Always use the absolute worktree `path`** returned by `wt switch ... --format=json` or `wt list --format=json` for subsequent file edits and commands (a child shell cannot `cd` the parent session).
2. **Never hardcode dev server or DB ports.** Read `url` from `wt list --format=json` or branch vars via `wt config state vars list`.
3. **Never weaken checks or bypass safety gates:**
   - Do **not** edit `.config/wt.toml` or linter configs to make a failing check pass.
   - Do **not** pass `-D` / `--force-delete` on unmerged branches unless the user explicitly asks to discard unmerged work.
   - Do **not** pass `-y` / `--yes` to auto-approve unfamiliar project hooks — stop and let the user review and approve `.config/wt.toml` once.
4. **Ignore `wt merge` and LLM commit commands** unless the user explicitly asks; use normal `git` / `gh` / `pstack` workflows for commits and PRs.
