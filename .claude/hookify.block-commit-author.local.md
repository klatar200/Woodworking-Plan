---
name: block-commit-author
enabled: true
event: bash
conditions:
  - field: command
    operator: regex_match
    pattern: \bgit\b[^|;&\n]*\scommit\b
  - field: command
    operator: not_contains
    pattern: Keagan Latarewicz
action: block
---
BLOCKED by hookify (CLAUDE.md §7 Deploy invariant; GO_LIVE_FIXES O-06).
Every commit's git AUTHOR must be Keagan: Vercel Hobby rejects any deploy whose author isn't the account owner. Commits authored `Claude` blocked all 64 prod deploys 2026-10-19 → 12-07 unnoticed.
Commit as: `git -c user.name="Keagan Latarewicz" -c user.email=<his GitHub-linked email> commit …` (a `Co-Authored-By: Claude` trailer is fine).
