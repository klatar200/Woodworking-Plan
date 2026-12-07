---
name: block-build-guard-removal
enabled: true
event: file
conditions:
  - field: file_path
    operator: regex_match
    pattern: (^|[\\/])(vercel|package)\.json$
  - field: content
    operator: regex_match
    pattern: (?:"buildCommand"\s*:|"vercel-build"\s*:\s*"(?![^"]*check-db-urls))
action: block
---
BLOCKED by hookify (CLAUDE.md §7 Deploy invariants; Sprint 6).
`vercel.json` `buildCommand` OVERRIDES `package.json` `vercel-build` and silently disables `scripts/check-db-urls.mjs`; `vercel-build` must start with `node scripts/check-db-urls.mjs`. In Sprint 6 DIRECT_URL pointed at dev while DATABASE_URL pointed at prod: green build, every plan page 500.
