---
name: block-planview-userid
enabled: true
event: file
conditions:
  - field: content
    operator: regex_match
    pattern: \bmodel\s+PlanView\s*\{[^}]*\buserId\b|"PlanView"[^;]*\bADD\s+COLUMN\s+"userId"
action: block
---
BLOCKED by hookify (CLAUDE.md §7 View tracking).
`PlanView` has NO `userId` and must not get one: a user-id'd view log is browsing history, and un-collecting it later is impossible. This is a business/privacy decision for Keagan, not an engineering change.
