# Status (2026-12)

**PS irm+scriptblock bootstrap (2026-12-16):** `bootstrap.ps1` is UTF-8 without BOM; documented one-liners strip U+FEFF before `Create`; scriptblock `-Help`/`-WhatIf` leave the caller session alive. This task did not publish or install into a consumer repo.

**Rust installer everywhere (2026-12-03):** public PATH = native `aiwf` binary; thin bootstrap; present-only soft-skip; Node hard-required for render/vendor/head. Crate: `crates/aiwf`.

**Project zones + configurable orchestrator** (OpenCode-first, P1–P5): **landed 2026-11-28**. **Cursor skills parity landed 2026-12-02** (thin lead rule, zone+profile skills, `--with-sdlc`). **Context cleanup 2026-12-02:** live installer = `opencode` + `cursor` only; `ports/omp|dsh|claude` emptied (RETIRED stubs); shared head → `tools/head/`.

**Core + flow + restrictions** for OMP / Cursor / OpenCode (pre-zones): **closed** (2026-11-06). Live smokes = install consumer → probe (see `.workflow/ledger/core-flow-complete-2026-11-06.md`, Forza `.workflow/ledger/smoke-live-omp-forza-2026-11-08.md`, FinManage OMP+Cursor `.workflow/ledger/smoke-live-omp-cursor-finmanage-2026-11-09.md`).

## Landed

| Area | State |
|------|--------|
| Ports-as-SRC | `ports/<client>/` = installer SRC; no root dogfood `.omp` / `.cursor` |
| Scaffold stage | **retired** on `generation: spec-roadmap`; legacy + lever only; `scaffolder` not default mid |
| Roadmap stage (Phase 1, 2026-11-13) | Named judge stage; `roadmap-begin`/`done`; `roadmap_session` + `roadmapper`; execute-begin needs roadmap-done on new gen; gate second axis spec↔roadmap |
| Generation cutover | Exclusive `generation: spec-roadmap` vs absent/`sp-adr`; design-lock without product ADR on new gen |
| Light containment (2026-11-28) | missing orchestrator → empty hooks; SWP/freeze off (sdlc); create-only + rails + zone-check + PROTECTED + repo-bounded `rm -rf` / PS `-Recurse -Force`; GIT_MUT = commit\|push\|merge\|reset\|clean |
| `by:judge` zone marker | grants / zone allow via judge entry |
| Path + bash bridge | adapters normalize tools; bash/PS → core guard decision before regex leftovers |
| Task create-only | overwrite existing `.workflow/tasks/*.md` denied (always-on) |
| Design C B-track | design_session / execute_session + judge + attribution fail-closed (OMP) |
| Domain roles collapse (phase 1) | Six `*-developer` removed from canon; default execute = `executor`; zonemap optional, not seeded (2026-11-09) |
| Flow opt-in + contract-key | plan/scaffold default off; ck12 strip id/supersedes/stage + binds; judge stage MISROUTE parity (2026-11-09) |
| Domain roles collapse (phase 2) | `ports/*/agents` regenerated via render (live five + roadmapper + scaffolder legacy); domain md removed; drift asserts committed ports (2026-11-09) |
| Bootstrap+docs (wave C, 2026-11-11) | Bootstrap = release zip+sha256 (not clone-root); shared head AIWF_CONFIG_HOME/XDG/~/.config/aiwf; legacy models.yml strip + modelRoles→OMP sync; all includes cursor+dsh; OpenCode rewrite-to-dest; update=re-bootstrap; uninstall keeps head |
| Installer CLI rewrite (2026-11-13) | Primary `tools/aiwf.ts` + `tools/install/**`; modes full|key|soft|yolo; four live flavors; thin shells; install-claude removed |
| OMP models.yml mirror + setup_roles 0=skip (2026-11-13) | Shared→agent non-authoritative `models.yml` mirror on ensure/persist + soft restore-if-absent; `setup_roles` menu `0) keep/skip` + prompt/help |
| Quality_gate + live docs ↔ roadmap spine (2026-11-13) | *(historical)* global spine — **superseded** by orchestrator+zone default (2026-11-28) |
| Project zones + orchestrator (2026-11-28) | `core/src/orchestrator/`, zone `sdlc`, thin OpenCode AGENTS, dogfood `.workflow/*.yml` |
| OpenCode live rollout (2026-12-02) | Install syncs primary `agents/aiwf.md`; `permission.bash` replace-on-sync (no stale merges); old global tree wiped+reinstalled by orchestrator after patch; ledger `opencode-flow-rollout-2026-12-02` |
| Cursor flow parity (2026-12-02) | Thin lead protocol; skills zone+profile gated (no global spine); install replaces `rules/aiwf-lead.mdc`; project `--with-sdlc` seeds `orchestrator.yml`/`flow.yml`; ledger `cursor-flow-parity-2026-12-02`. Live reinstall is orchestrator follow-up |
| OpenCode project dogfood + docs cutover (2026-12-02) | Project install `--target . --with-sdlc` in product repo; docs model → project-local flow; track `orchestrator.yml`/`flow.yml`; publish WL + `zones/`; **full publish deferred** until policy gate green / explicit operator run (`core/test/cursor-port.test.ts`; Cursor SRC landed `2b244df`); ledger `docs-opencode-dogfood-2026-12-02` |
| OMP queue_batch retire (2026-12-02) | Removed `tools/queue_batch*`; `queue-rpc-cli` fail-closed; adapters `omp`/`dsh`/`claude` RETIRED stubs; zero `.omp/` imports under `tools/`; ledger `retire-omp-queue-2026-12-02` |
| OpenCode V2 permissions (2026-12-03) | Generated `opencode.json` + agents: native V2 `permissions` (no deprecated `tools`/`permission`/`bash`); merge drops stale shell; adapter+render; ledger `opencode-v2-config-2026-12-03` |

Pointers: `.workflow/ledger/b-track-status-2026-10-30.md`, `layout-agents-cleanup-2026-11-02.md`, `core-ports-finish-2026-11-06.md`, `wave-c-bootstrap-docs-2026-11-11.md`.

## Deferred forever

Until explicit reopen:

| Item | Note |
|------|------|
| Full zone-guard rebind | Thin path-bridge landed; full rebind design deferred |
| Bounce / revise machines | revise_budget counters included |
| CC `design_session` | Claude Code port lacks in-session design_session parity |
| OMP loader §6.2 | Loader work deferred |

## Docs layout

Live root = `map` / `status` / `keys` only. Prior design/research/decisions stay in local-canon `docs/archive/` (not in the public dist).
