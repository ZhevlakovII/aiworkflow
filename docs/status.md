# Статус (2026-12)

**PS irm+scriptblock bootstrap (2026-12-16):** `bootstrap.ps1` UTF-8 без BOM; документированные one-liner снимают U+FEFF перед `Create`; scriptblock `-Help`/`-WhatIf` не закрывают сессию. Publish и consumer install в этой задаче не делались.

**Rust installer everywhere (2026-12-03):** публичный PATH = native `aiwf` binary; thin bootstrap; present-only soft-skip (opencode+cursor); Node hard-required для render/vendor/head. Crate: `crates/aiwf`.

**Project zones + configurable orchestrator** (OpenCode-first, P1–P5): **landed 2026-11-28** — global orchestrator shell, zone pack `sdlc`, thin `ports/opencode/AGENTS.md`, docs refresh. **Cursor skills parity landed 2026-12-02** (thin lead rule, zone+profile skills, `--with-sdlc`). **Context cleanup 2026-12-02:** live installer = `opencode` + `cursor` only; `ports/omp|dsh|claude` emptied (RETIRED stubs); shared head → `tools/head/`.

**Core + flow + ограничения** для OMP / Cursor / OpenCode (pre-zones): **закрыты** (2026-11-06). **DSH (P0):** `ports/dsh/` Cordis-плагин + `install-dsh` + `dshGuardDecision` (2026-11-09, execute-ports-dsh-p0). **DSH (P1):** merge + ast-index discovery + telemetry + `setup -Flow all` включает dsh (execute-ports-dsh-p1, 2026-11-09). **DSH (P2):** plan/synthesize/archive_spec + queue-runner + WATCHDOG doc + fan-out unsupported (execute-ports-dsh-p2, 2026-11-09). Лайв-смоки = install в consumer → пробы (см. `.workflow/ledger/core-flow-complete-2026-11-06.md`, smoke Forza `.workflow/ledger/smoke-live-omp-forza-2026-11-08.md`, smoke FinManage OMP+Cursor `.workflow/ledger/smoke-live-omp-cursor-finmanage-2026-11-09.md`).

## Заземлилось

| Область | Состояние |
|---------|-----------|
| Ports-as-SRC | `ports/<client>/` = SRC инсталлера; нет root dogfood `.omp` / `.cursor` |
| Стадия scaffold | **retired** на `generation: spec-roadmap`; legacy + lever only; `scaffolder` не default mid |
| Стадия roadmap (Phase 1, 2026-11-13) | Named judge stage; `roadmap-begin`/`done`; `roadmap_session` + `roadmapper`; execute-begin требует roadmap-done на new gen; gate second axis spec↔roadmap |
| Generation cutover | Exclusive `generation: spec-roadmap` vs absent/`sp-adr`; design-lock без product ADR на new gen |
| Light containment (2026-11-28) | missing orchestrator → empty hooks; SWP/freeze off (sdlc); create-only + rails + zone-check + PROTECTED + repo-bounded `rm -rf` / PS `-Recurse -Force`; GIT_MUT = commit\|push\|merge\|reset\|clean |
| Маркер `by:judge` | mutual exclusion: begin без legacy-зоны; grants apply на входе judge |
| Path + bash bridge | адаптеры нормализуют тулы; bash/PS → core guard decision до regex-хвостов харнесса |
| Task create-only | overwrite existing `.workflow/tasks/*.md` denied (always-on) |
| Design C B-track | `design_session` / `execute_session` + judge + attribution fail-closed (OMP) |
| Domain roles collapse (phase 1) | Шесть `*-developer` убраны из канона; default execute = `executor`; zonemap optional, not seeded (2026-11-09) |
| Flow opt-in + contract-key | plan/scaffold default off; ck12 strip id/supersedes/stage + binds; judge stage MISROUTE parity (2026-11-09) |
| Domain roles collapse (phase 2) | `ports/*/agents` регенерированы рендером (live five + roadmapper + scaffolder legacy); domain md удалены; drift test сверяет committed ports (2026-11-09) |
| Global rollout + Composer seed (2026-11-10) | Global OMP/Cursor/DSH reinstall (live five + roadmapper); public `origin/main` republished; `smol`/seed cheap-default = xAI Composer (не local Qwen); matrix 4.7 на producer/slow/scaffolder |
| Cursor model_map ↔ OMP (2026-11-10) | tools/adapters/cursor.yml: composer-2.5-fast / grok-4.7-high-fast (не sonnet/opus); global Cursor reinstall |
| plan/synthesize/archive defaults (2026-11-10) | `resolveStrongModel` from live OMP modelRoles (producer→slow→default); OpenCode oneshot → omp -p |
| Installer vendor+rewrite (wave B, 2026-11-11) | Все flavor installers (`install`/`install-*` ps1+sh) зовут `tools/install-runtime.ts`: vendor `core/src` в dest, rewrite imports file-relative, commands abs-in-dest; OpenCode oneshot/reason overlay; Cursor included; `-Check` would-vendor |
| Bootstrap+docs (wave C, 2026-11-11) | Bootstrap = release zip+sha256 (not clone-root); shared head AIWF_CONFIG_HOME / XDG / ~/.config/aiwf; legacy models.yml strip + modelRoles→OMP sync; all includes cursor+dsh; OpenCode rewrite-to-dest; update=re-bootstrap; uninstall=installer flag, head preserved |
| Install shadow stdout fix (2026-11-12) | `rewrite-imports`/`vendor`/`rewrite-commands` status → stderr; bash `new_import_rewritten_shadow` redirects runtime to `>&2` so command-sub captures only shadow path (macOS rsync exit 23) |
| Bootstrap curl\|bash stdin stamp (2026-11-12) | setup invoke `</dev/tty` or `</dev/null` so child cannot steal bootstrap pipe; STAMP_OK before cache rm; setup_roles uses /dev/tty when stdin not TTY |
| PS stderr capture + roles skip (2026-11-12) | Flavor installers: `2>&1` node capture under EAP Continue, throw only on exit≠0 (NativeCommandError fix); setup_roles `s`=keep-current + `--defaults` fills only empty roles |
| Harness-protected vendor + Enter keep (2026-11-13) | `install-runtime` vendors `tools/harness-protected.ts` + rewrites clone-relative imports under dest; `setup_roles` Enter keeps non-empty modelRoles (even NOT in models.yml); `models.yml.example` xai-oauth stub matches machine-head seed ids |
| Harness re-vendor + keep harden + Cursor soft-skip (2026-11-13) | After tools mirror, `vendor-harness` restores `dest/tools/harness-protected.ts` (install + install-opencode sh/ps1); smoke wipe+re-vendor; `setup_roles` keep tokens `s/skip/k/keep` + unknown keeps non-empty cur; setup soft-skips Cursor when PATH/app absent |
| OMP models.yml mirror + setup_roles 0=skip (2026-11-13) | Shared→agent non-authoritative `models.yml` mirror on ensure/persist + soft restore-if-absent; `setup_roles` menu `0) keep/skip` + prompt/help |
| Quality_gate + live docs ↔ roadmap spine (2026-11-13) | *(historical)* global spine alignment — **superseded** для product default orchestrator+zone (2026-11-28) |
| Project zones + orchestrator (2026-11-28) | `core/src/orchestrator/`, zone `sdlc`, seeds, OpenCode thin AGENTS, dogfood `.workflow/*.yml`; smoke `.workflow/ledger/smoke-project-zones-orchestrator-2026-11-28.md` |
| OpenCode live rollout (2026-12-02) | Install копирует primary `agents/aiwf.md`; `mergeOpencodeJson` заменяет `permission.bash` целиком (без stale deny); старый global tree — wipe+reinstall оркестратором после патча; ledger `opencode-flow-rollout-2026-12-02` |
| Cursor flow parity (2026-12-02) | Thin lead protocol; skills zone+profile (нет глобального spine); install **заменяет** `rules/aiwf-lead.mdc`; project `--with-sdlc` сеет `orchestrator.yml`/`flow.yml`; ledger `cursor-flow-parity-2026-12-02`. Live reinstall — оркестратор после патча |
| OpenCode project dogfood + docs cutover (2026-12-02) | Project install `--target . --with-sdlc` в product repo; docs/AGENTS/README/INSTALL → project-local flow model; git track `orchestrator.yml`/`flow.yml`; publish WL + `zones/`; **полный publish отложен** до green-light policy gate (`core/test/cursor-port.test.ts`) / явного operator run (Cursor SRC landed `2b244df`); ledger `docs-opencode-dogfood-2026-12-02` |
| OMP queue_batch retire (2026-12-02) | Удалены `tools/queue_batch*`; `queue-rpc-cli` fail-closed; адаптеры `omp`/`dsh`/`claude` — RETIRED stubs; без `.omp/` импортов в `tools/`; ledger `retire-omp-queue-2026-12-02` |
| OpenCode V2 permissions (2026-12-03) | Сгенерированный `opencode.json` + agents: native V2 `permissions` (нет deprecated `tools`/`permission`/`bash`); merge drop stale shell; adapter+render; ledger `opencode-v2-config-2026-12-03` |

Указатели: `.workflow/ledger/b-track-status-2026-10-30.md`, `layout-agents-cleanup-2026-11-02.md`, `core-ports-finish-2026-11-06.md`, `flow-rollout-composer-2026-11-10.md`, `cursor-omp-model-align-2026-11-10.md`, `plan-strong-model-modelroles-2026-11-10.md`, `wave-b-installers-vendor-2026-11-11.md`, `wave-c-bootstrap-docs-2026-11-11.md`.

## Отложено навсегда

Пока явно не откроем заново:

| Пункт | Заметка |
|-------|---------|
| Полный rebind zone-guard | Тонкий path/bash-bridge уже есть; полный design rebind отложен |
| Bounce / revise machines | в т.ч. счётчики `revise_budget` |
| CC `design_session` | у Claude Code нет parity in-session design_session |
| OMP loader §6.2 | работа над loader отложена |

## Раскладка доков

Живой корень = `map` / `status` / `keys` (RU). EN → `docs/en/`. Старое design/research/decisions — в локальном `docs/archive/` (не в публичном dist).
