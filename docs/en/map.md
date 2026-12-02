# Repo map

Product tree for AI Workflow (harness-neutral SDLC layer).

| Path | Role |
|------|------|
| `canon/` | Roles SSOT (+ example `zonemap.yml`, not seeded; `delegation` skeleton). Roles → port agents at install/render. |
| `core/` | Engine: rails L1–L3, judge/stage, gate-lint, render, command-hook / zone guards. |
| `tools/` | Node CLI `tools/aiwf.ts` + `tools/install/**`, thin setup/bootstrap shells, adapters, templates. |
| `ports/<client>/` | **Port SRC** — live: `opencode`, `cursor`; `ports/omp/`, `ports/dsh/`, `ports/claude/` — empty RETIRED stubs (2026-12-02). |
| `zones/<id>/` | **Installable zone pack SRC** (manifest + seeds; e.g. `zones/sdlc/`). Pack runtime under `core/src/zones/<id>/`. |
| `.workflow/` | Tasks, ledger, stage journals, active-zone; `orchestrator.yml` + optional `flow.yml` when a zone is installed. |

## Install destinations

**Two layers:** (1) optional global flavor install (`node tools/aiwf.ts install <flavor>`); (2) **project install** `--target <repo>` stamps `.<client>/` in the repo and (with `--with-sdlc`) tracks `.workflow/orchestrator.yml` + `.workflow/flow.yml` + zone pack `sdlc`.

Installers copy `ports/<client>/` (SRC) → consumer dest. OpenCode dogfood in this repo = project install at repo root (`--target . --with-sdlc`); live `.opencode/` is gitignored (managed block); port SRC lives in `ports/opencode/`.

Project overlays belong in the **consumer** project, not in canon. Empty zonemap is not seeded.

## Public dist

`publish.ps1` / `publish.sh` whitelist includes `zones/` (installable zone packs) alongside `canon`, `core`, `ports`, `tools`, live `docs/map|status|keys` (+ `docs/en`). `docs/archive/` is not shipped.


## Shared head + runtime dest

- Shared head (models/modelRoles): `AIWF_CONFIG_HOME` → `$XDG_CONFIG_HOME/aiwf` → `~/.config/aiwf`.
- Install dest (each flavor) vendors `core/src` at `<dest>/core/src`; bootstrap cache and `~/.aiworkflow` are not runtime roots.
- Live installer flavors: `opencode` | `cursor` (preset `all`). Retired from UX: `omp` | `dsh` | `claude` | `codex` | `both`. Modes: `full` | `key` | `soft` | `yolo`.
- Uninstall = managed flavor trees only; shared head never purged.
## Orchestrator + zone packs

Global surface is a **thin orchestrator**: `.workflow/orchestrator.yml` + zone loader in `core/src/orchestrator/`. Empty `zones` → no zone behavior until a pack is installed.

**No global always-on stage spine.** Stages and profiles come from an **installed zone** and repo `.workflow/flow.yml` (for `sdlc`, profile membership). Without a zone, SDLC session flow is not the product default.

Canon roles render into port agents; who runs when is zone + task. Historical spine / generation notes — `docs/en/keys.md` (some superseded).

## Live docs

- `docs/map.md` — this file
- `docs/status.md` — current product status
- `docs/keys.md` — key decisions

History (design ADRs, research, old install notes) lives in local-canon `docs/archive/` only — not shipped in the public installable tree.
