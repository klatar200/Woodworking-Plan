---
name: block-ps1-encoding
enabled: true
event: file
conditions:
  - field: file_path
    operator: regex_match
    pattern: \.ps1$
  - field: content
    operator: regex_match
    pattern: [^\x00-\x7F]|\b(Out-File|Set-Content|Add-Content)\b[^\n]*-Encoding\s+utf8\b
action: block
---
BLOCKED by hookify (CLAUDE.md §5: `.ps1` = pure ASCII; PowerShell 5.1 UTF-8 BOM breaks parsers).
A `.ps1` file must contain only ASCII (a BOM, em-dash or box-drawing character causes parse errors in PS 5.1), and must not write tool-parsed files with `-Encoding utf8` (adds a BOM). Replace the character with ASCII; write parsed files with the Write tool or a tool-native output flag.
