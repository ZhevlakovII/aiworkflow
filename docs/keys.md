# Ключевые решения

Только короткие локи. Археология → `docs/archive/` (local-canon only; не в публичном installable surface). EN-зеркало → `docs/en/`.

## Publish

- Публичный dist = whitelist через `publish.sh` / `publish.ps1` (**включая `zones/`**); никогда `git push origin master` — только `bash publish.sh` или `.\publish.ps1`. Полный push/release **отложен** до operator green-light: устаревший `core/test/cursor-port.test.ts` ещё ожидает старый spine (блокирует default rail policy gate) **или** пока publish явно не запустят — ZipOnly с `zones/` уже ок.

## Project zones + configurable orchestrator (2026-11-28) — **текущий lock**

- Глобальная поверхность = **orchestrator shell** (OpenCode-first landed P1–P5): `core/src/orchestrator/`, loader, empty hooks until zone binds.
- **Zone pack `sdlc`:** SRC `zones/sdlc/` + runtime `core/src/zones/sdlc/`; opt-in seed `orchestrator.yml` + `flow.yml` (seedIfAbsent, не перетирать).
- Стадии = **membership профиля** в `.workflow/flow.yml`, не глобальный enum и не task free-form list. Resolver: task `profile` → repo `default` → иначе **block**.
- Нет глобальной роли «lead» в AGENTS; `delegate` / `writes` / `lock` в orchestrator.yml.
- Ledger: `.workflow/ledger/project-zones-orchestrator-2026-11-28.md`, smoke `.workflow/ledger/smoke-project-zones-orchestrator-2026-11-28.md`.
- **Cursor skills/port SRC landed (2026-12-02, `2b244df`):** thin orchestrator lead rule, zone+profile skills (judge-cli / rail CLI), project `--with-sdlc` seeds. Ledger `.workflow/ledger/cursor-flow-parity-2026-12-02.md`; строка в `docs/status.md`.
- **Процесс в репо:** только `.workflow/orchestrator.yml` + `flow.yml` после project `--with-sdlc` (не глобальный AGENTS). Dogfood OpenCode в этом репо: project install A (`--target . --with-sdlc`).
- **Deferred:** parity OMP / DSH; **full publish** — policy gate / operator run (Publish выше), не отсутствие Cursor SRC.
- **OMP queue (2026-12-02):** `tools/queue_batch*` удалены; `core/src/ops/queue-rpc-cli.ts` — fail-closed (без OMP spawn); fan-out не воссоздавать без нового порта. Ledger `.workflow/ledger/retire-omp-queue-2026-12-02.md`.

## Макро-флоу *(superseded как product default — 2026-11-28)*

Раньше product docs учили **глобальный always-on spine** и session-тулы по умолчанию. После project zones это относится к **установленной zone `sdlc`** и конкретному `flow.yml`, не к корневому AGENTS.

**Исторический дефолт spine:** `classify → design(spec) → roadmap → execute → gate → report` (design+roadmap для нетривиального).

**Каталог стадий (внутри zone, не глобальный продукт):** classify · design · roadmap · execute · gate · report. Имена `plan` / `scaffold` **не** в каталоге. Critic — opt-in. Plan-тул — non-gate utility.

**Generation marker** (артефактный dialect **внутри** zone/task, не выбор стадий): `generation: spec-roadmap` vs absent/`sp-adr` — см. legacy contracts.

- Session-драйверы и judge — при загруженной zone. Cursor skills следуют profile membership (judge-cli / rail CLI; нет in-session `*_session`). OMP может ещё отражать старую модель до parity.
- Механический design-гейт = `gate-lint` / judge — красный ≠ PASS.
- Task-file (`.workflow/tasks/<id>.md`) — иммутабельный контракт.

## Роли

Текст канона: `canon/roles/` → в port `agents/` на install/render.

producer · critic · explorer · roadmapper · executor. `scaffolder` — retired на `spec-roadmap` (legacy only). Доменный агент — не канон: consumer overlay + запись заполненной project zonemap.

Резолв execute: нет карты / пустая / miss / deny / ambiguous → `executor`; ровно одно совпадение → имя из карты. Правила проекта на `executor` (и любом domain-акторе) важнее общих идиом. Produce ≠ decide: worker производит; critic находит; **лочит** тот, кто указан в `orchestrator.yml` `lock` (historical docs: «lead»).

## Рельсы L1–L3

Сырой `git commit|push|merge|reset|clean` режет хук (узкий GIT_MUT). Только rail CLI / gated-тулы (`core/src/rails/cli.ts`): commit → push → merge. На L1 — zone-check staged-путей. `git add` / checkout / stash и т.п. — не в belt.

## Zone-guards (что живо)

| Слой | Поведение |
|------|-----------|
| Path / Write | command-hook + адаптеры; allow-глобы active-zone |
| Bash / PS | мост в core guard (create-only + security floor) до regex-хвостов харнесса |
| Create-only | overwrite существующего `.workflow/tasks/<id>.md` — deny |
| PROTECTED | `.git` / `.omp` / `.opencode` (и port-specific) |
| `rm -rf` / PS `-Recurse -Force` | repo-bounded: deny только цели вне repo root; piped / без пути → deny |
| `by:judge` | зона/grants через judge, не freeform |
| Не живо (sdlc default) | полный SWP-belt / lead freeze (binding off; код может остаться за флагом) |
| Не живо | полный design rebind zone-guard (отложен навсегда) |

## Ограничения

- **Light containment** — create-only + rails + zone-check + PROTECTED + repo-bounded `rm -rf` и PS recursive-force; missing `.workflow/orchestrator.yml` → пустые hook bindings.
- **by:judge** — зона/grants от судьи, не произвольный lead-write зоны.
- **Tasks** — create-only контракты; после авторства не переписывать.
- **Ports-as-SRC** — правим `ports/<client>/`; project install штампует live `.<client>/` (managed gitignore). Процесс = трекаемые `orchestrator.yml` + `flow.yml`. Этот репо dogfood'ит OpenCode через project install A; live harness в корне допустим, но не коммитится.

## Порты

| Клиент | SRC | Dest у consumer | Installer |
|--------|-----|-----------------|-----------|
| cursor | `ports/cursor/` | `.cursor/` / `~/.cursor` | **live** |
| opencode | `ports/opencode/` | `.opencode/` (+ root `opencode.json`) | **live** |
| omp | `ports/omp/` | (stub) | **retired** 2026-12-02 |
| dsh | `ports/dsh/` | (stub) | **retired** 2026-12-02 |
| claude | `ports/claude/` | (stub) | **retired** 2026-12-02 |

**Installer CLI:** end-user primary = native `aiwf` binary (PATH shim after bootstrap: `setup` \| `install` \| `uninstall` \| `head`); maintainer checkout = `cargo run -p aiwf` or `node tools/aiwf.ts`. Node stays hard-required for render/vendor/head subprocesses. Modes `full|key|soft|yolo`; soft never overwrites existing shared head; uninstall never touches `~/.config/aiwf`. Live: `opencode` \| `cursor` \| `all`. Rejected: `omp` \| `dsh` \| `claude` \| `codex` \| `both`.

**DSH P1 (2026-11-09):** `gated_merge`, `code_search`/`outline`/`callers` (ast-index), `hooks/dsh-telemetry.ts`, seed `delegation.yml`, setup `--flow all` → dsh.

**DSH P2 (2026-11-09):** `plan`/`synthesize`/`archive_spec`, `hooks/queue-runner` (`DSH_QUEUE`/`AIWF_QUEUE`), `WATCHDOG.md`+`WATCHDOG.yml` (doc-only advisor), fan-out **unsupported** (`backend.ts` fail-closed).

## Shared head + install lifecycle (2026-11-11)

### Shared head path

Resolve: `AIWF_CONFIG_HOME` → `$XDG_CONFIG_HOME/aiwf` → `~/.config/aiwf` (Windows: profile `.config/aiwf`, not %APPDATA%).
Contents: `models.yml` (providers, maxSubagents) + `config.yml` **only** `modelRoles`.
Theme stays in flavor OMP config. Product-block never copied into head.

### Legacy migrate + modelRoles sync

- If shared head absent and home agent has binding → one-shot import models.yml and/or modelRoles (no product-block).
- After **successful** copy: **strip** legacy home-agent models.yml. Failed copy does not delete.
- Do **not** strip modelRoles from OMP home `config.yml` as sole store.
- **Sync shared → OMP** modelRoles on seed, import, every setup_roles write (product block preserved).
- Also sync/mirror non-empty shared `models.yml` → OMP home agent `models.yml` (non-authoritative, same lifecycle as modelRoles).
- User edits shared head. OpenCode/DSH do not read the OMP mirror.
- Project `.omp/models.yml` and `.dsh-aiwf/models.yml` beat shared list.

### Bootstrap (not clone-root)

- **PS 5.1 irm+scriptblock (2026-12-16):** публичный `irm` держит UTF-8 BOM как U+FEFF; документированный путь снимает BOM (`TrimStart([char]0xFEFF)`) до `[scriptblock]::Create`. Scriptblock не зовёт process `exit` (сессия жива); `-File` по-прежнему выходит из процесса.

bootstrap downloads `aiworkflow-install.zip` + neighbor sha256, verifies, extracts to **temp** cache,
syncs payload → stable home (`~/.local/share/aiwf` / `%LOCALAPPDATA%\aiwf` / `$AIWF_HOME`),
installs shim `~/.local/bin/aiwf` (`aiwf.cmd` on Windows), runs setup from stable home,
deletes **temp** cache only on success (stable home kept). On failure retains temp + prints path.
End-user CLI = `aiwf …`, not relative `node tools/aiwf.ts` from `$HOME`.
Does not delete existing `~/.aiworkflow`. Dest is self-contained with vendored `<dest>/core/src`.

### Flow membership

`opencode|cursor|all`. Default `all` = live pair. Retired tokens exit 2.
Harness CLI soft-optional on multi-flow (solo flow hard for that flow).

### Path rewrite (all flavors incl OpenCode)

OpenCode **does** rewrite core paths (stale INSTALL claim that it skips rewrite because `../lib` is relative is false).
All flavors rewrite to **vendored dest**, not clone/cache.

### Update / uninstall

- **Update** = re-bootstrap latest/pin with sum verify; head preserved; project models seed-if-absent preserved; modelRoles still synced OMP from head.
- **Uninstall** = installer flag: removes managed flavor trees incl vendored core + mirrored canon agents; may clear download cache;
  does **not** remove shared head / OMP modelRoles mirror without explicit head purge; does **not** delete `~/.aiworkflow` or user project seed-if-absent without purge.
