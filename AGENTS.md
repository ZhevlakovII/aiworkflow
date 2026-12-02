# AI Workflow

Harness-neutral **orchestrator** shell for this repository. Enforcement lives in `core/` (rails, hooks, zone loader), not in model judgment.

**Live docs (RU SSOT):** [`docs/map.md`](docs/map.md) · [`docs/status.md`](docs/status.md) · [`docs/keys.md`](docs/keys.md)  
**EN mirror:** [`docs/en/`](docs/en/). Historical design/research stays in local canon, not in the public installable tree.  
**Ledger:** `.workflow/ledger/`

## Start here

Read **`.workflow/orchestrator.yml`**: `delegate`, `writes`, `zones`, `lock`, `handoff`. Load listed zone packs via the zone loader (`core/src/orchestrator/`). Empty or absent `zones` → no zone-bound session or hook behavior.

Flow profiles live in repo **`.workflow/flow.yml`** only when a zone pack (e.g. optional **`sdlc`** in `zones/sdlc/`) is installed — not in this file.

## Product tree

- **`canon/`** — roles SSOT → port `agents/` at install/render.
- **`core/`** — orchestrator config, zone loader, rails, judge, render, hooks.
- **`tools/`** — CLI, installers (`tools/install/**`), adapters.
- **`ports/<client>/`** — port SRC; **live** `opencode` + `cursor` only (2026-12-02). `ports/omp|dsh|claude` are empty RETIRED stubs. Project install stamps consumer `.<client>/`. SDLC = `.workflow/orchestrator.yml` + `.workflow/flow.yml` when a zone is installed.
- **`zones/<id>/`** — installable zone pack SRC (manifest + seeds); runtime under `core/src/zones/<id>/`.

Project overlays (zonemap, delegation) belong in the **consumer** project, not in canon.

## Orchestrator behavior

- Respect **`delegate`** / **`writes`** — production artifacts via workers when `delegate: strict`; paths outside `writes` are not for orchestrator self-write (often `writes` is `.workflow/**` only).
- **`lock`** — who locks contracts: `orchestrator` | `human` | `none`.
- Hook bindings (rail reach; optional SWP/freeze when a zone turns them on) register **only when a loaded zone binds them** — empty registry without a zone. Default **sdlc** light containment: create-only + rails + zone-check + PROTECTED + repo-bounded `rm` (SWP/freeze off).
- Security floor stays global (not an SDLC stage binding).

## Write-zone ≠ zone pack

**`.workflow/active-zone.json`** (per-task worker allow-globs) is separate from zone packs and `orchestrator.yml`. Staged-path checks on commit use write-zone; zone-guard applies regardless of which pack is loaded.

Harness-specific behavior lives under `ports/<client>/AGENTS.md` after project install — see `docs/status.md`.

## Subagents / roles

Canon: `canon/roles/` (producer, critic, explorer, roadmapper, executor, …). Which agent runs when is decided by the installed zone, task contract, and project zonemap — not by a global recipe here.

## Invariants

- Task-file (`.workflow/tasks/<id>.md`) is immutable contract.
- Produce ≠ decide: workers produce; critic emits findings; locker per `lock` in orchestrator config.
- Narrow handoff when `handoff: narrow` (pointer + short return).
- Mechanical gates where the zone binds them — red ≠ PASS.

## Discovery

Prefer `ast-index` / targeted tools over mass tree dumps.