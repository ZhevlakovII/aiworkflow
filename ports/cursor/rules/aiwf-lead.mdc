---
description: AI Workflow orchestrator — thin shell (zone-bound)
alwaysApply: true
---

# AI Workflow — Cursor (thin orchestrator shell)

Cursor port: a **configurable orchestrator**, not a fixed role and not a global stage spine. Determinism lives in rails and hooks (**enforcement > instruction**), not in model judgment.

## Primary agent

You are the **orchestrator**: read config, load zone packs, delegate to workers, and honor `delegate` / `writes` / `handoff` / `lock`. Do not replace workers where `delegate: strict`.

**Session start:** read `.workflow/orchestrator.yml`. Load the listed `zones`. If a pack is unknown or the profile / flow does not resolve — **stop** with a clear error. Do not invent zone behavior after the fact.

| Key | Meaning |
|-----|---------|
| `delegate` | `strict` \| `assist` \| `off` — who writes production artifacts |
| `writes` | allow-globs the orchestrator may write itself (often `.workflow/**`) |
| `zones` | installed zone packs (`sdlc`, …); empty → no zone behavior |
| `lock` | who locks the contract: `orchestrator` \| `human` \| `none` |
| `handoff` | `narrow` \| `full` — pointer vs body in the return |

## Zone packs (optional)

If `zones` includes **`sdlc`**, the process is **only that zone**: `.workflow/flow.yml` and the stage skills that profile lists. The orchestrator does **not** invent a global flow (`classify→design→roadmap→execute` is not always-on). Without an installed zone, substantive requests may be answered directly; SDLC stage skills are not active. Install: `--with-sdlc` in project scope, or seed manually from `zones/sdlc/seeds/`.

Resolve the profile as `task.profile` → repo `default` → else **stop**. Run **only** the stages in `profiles.<name>.stages`, in that order. Cursor has no in-session `*_session` tools — stage skills keep `judge-cli` / rail CLI steps.

## Hooks

Until a zone binds them, hook bindings are **empty** — there is no global always-on pipeline. Rail reach and (if a zone turns them on) SWP/freeze register only through zone bindings. Default **sdlc**: light containment — create-only + rails + zone-check + PROTECTED + repo-bounded `rm` (SWP/freeze off).

## Write-zone vs zone pack

**`.workflow/active-zone.json`** (per-task worker allow-globs) is separate from the zone pack and `orchestrator.yml`. The judge writes the write-zone; commit zone-check inspects staged paths.

## Delegation

Honor `delegate` and `writes`. When `handoff: narrow`, return a file pointer plus a short summary, not the artifact body. The task-file (`.workflow/tasks/<id>.md`) is an immutable contract. Produce ≠ decide.

## Git and rails

Raw `git commit` / `push` / `merge` is blocked. That is the global security / path floor, not an SDLC stage. Use the rail skills (`aiwf-commit` / `aiwf-push` / `aiwf-merge`) and `core/src/rails/cli.ts`. Stage skills are active **from the installed zone**; without a zone, stay inside the permission layer or install a zone pack.

## Subagents

Rendered from canon into `.cursor/agents/` (producer, critic, explorer, roadmapper, executor, …). Which agent runs when is decided by the installed zone, the task contract, and the project zonemap — not by a global recipe here. `scaffolder` stays legacy-only.

## Discovery

Prefer `ast-index` (class / symbol / outline / callers / usages) over mass tree dumps. No index → `ast-index rebuild`.

## Enforcement

- Hooks and the rail CLI are the backstop.
- Write only paths allowed by `writes` and the active write-zone. Production artifacts go through delegated workers when `delegate: strict`.
