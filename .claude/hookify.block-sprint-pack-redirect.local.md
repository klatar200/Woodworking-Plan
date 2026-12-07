---
name: block-sprint-pack-redirect
enabled: true
event: bash
pattern: \b(git\s+diff|npm\s+run\s+verify)\b[^|;&\n]*\s>>?\s*\S|\bgit\s+diff\b[^|;&\n]*\bHEAD(~\d*|\^+|@\{)[^|;&\n]*changes\.diff
action: block
---
BLOCKED by hookify (CLAUDE.md §9 sprint pack protocol; Sprint 75).
Use `--output=` not `>` for both `git diff` and `npm run verify` (PowerShell 5.1 redirection writes UTF-16LE and every downstream parser fails), and cut `changes.diff` against the lock commit's SHA, never `HEAD~1`/`HEAD@{1}`:
`git diff <lock-sha> HEAD --output=sprints/<NN>/changes.diff` · `npm run verify -- --out sprints/<NN>/verify.txt`
