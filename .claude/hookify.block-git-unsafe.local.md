---
name: block-git-unsafe
enabled: true
event: bash
pattern: \bgit\s+(checkout\s+(.*\s)?-[bB]\b|switch\s+(.*\s)?(-c|-C|--create)\b|branch\s+(?!-)[\w./-]+(\s|$)|push\s+(.*\s)?(--force|--force-with-lease|-f)(\s|=|$)|push\s+(.*\s)?\+\S|reset\s+--hard)|\bgh\s+pr\s+create\b
action: block
---
BLOCKED by hookify (CLAUDE.md §4 trunk-based: commit + push straight to `main`, no branches/PRs; CI = detector, fix forward).
No new branches, no pull requests, no force-push, no `reset --hard` (history-destroying).
