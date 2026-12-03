## No backup files

Never create backup copies such as `*.bak`, `*.bak-<date>`, `*.orig`, or `cp file file.old`, locally or on a server. Rely on the real source of truth: git, Secret Manager, Terraform, or the change shown in the reply as a diff you can reverse. If no source of truth exists and a rollback copy seems necessary, ask first.

## Notion Workspace

Before ANY Notion read/write, read `/Users/rustancorpuz/.pi/agent/notion-os/OPERATING-RULES.md` and fetch the canonical Notion Operating Contract. Never delete pages without explicit user approval; never fetch, quote, or move `Passwords` (`3f2ad88a-64e0-8049-9ca0-ce95ef1eab07`).
