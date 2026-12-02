---
name: aiwf-scaffold
description: Scaffold stage — legacy + scaffold lever only; new work uses aiwf-roadmap
---

**Legacy only.** Retired from the default path. Do not delete this skill. On `generation: spec-roadmap` use `aiwf-roadmap` when that stage is in the profile.

Optional. Requires zone `sdlc` in `.workflow/orchestrator.yml` and `.workflow/flow.yml` (project install: `--with-sdlc`).

This skill remains for **legacy** `generation: sp-adr` (or absent) **with** the scaffold lever on only.

**Zone + profile gate:**

1. Read `.workflow/orchestrator.yml` and `.workflow/flow.yml`. Resolve profile: `task.profile` → repo `default` → else **stop**.
2. If `scaffold` is **not** in `profiles.<name>.stages` (typical) — **stop**, unless an explicit legacy lever / `generation: sp-adr`.
3. Cursor has no `scaffold_session` tool. On `generation: spec-roadmap` the judge refuses this stage.

**Mechanical steps** (only after the gate):

1. Read task-file (`allow`, DoD). Task id = basename without `.md`. Refuse if generation is `spec-roadmap`.
2. Judge begin:
   ```
   node "<clone>/core/src/stage/judge-cli.ts" scaffold-begin --task <task-file>
   ```
3. Write `.workflow/active-zone.json` `{"task":"<id>","allow":[...],"by":"judge"}` (UTF-8, no BOM).
4. Spawn subagent `scaffolder` (fixed; no zonemap domain resolve) in zone; narrow return only.
5. Zone check staged vs allow (diagnostic; no judge event):
   ```
   node "<clone>/core/src/zone/zone-check-cli.ts" --allow "<csv>" [--deny "<csv>"] --staged
   ```
6. Judge done (`ok` if zone clean, else `violation`):
   ```
   node "<clone>/core/src/stage/judge-cli.ts" scaffold-done --task <task-file> --outcome ok|violation
   ```
7. Commit via rail (no `--gate` while zone active):
   ```
   node "<clone>/core/src/rails/cli.ts" commit -m "<msg>"
   ```
8. Delete `.workflow/active-zone.json`. Report files / zone / gate / commit.
