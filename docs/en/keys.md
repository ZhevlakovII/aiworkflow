# Key decisions

Short locks only. Archaeology → `docs/archive/` (local-canon only; not part of the public installable surface).

## Publish

- Public dist = whitelist via `publish.sh` / `publish.ps1` (**includes `zones/`**); never `git push origin master` — only `bash publish.sh` or `.\publish.ps1`. Full push/release **deferred** until operator green-light: stale `core/test/cursor-port.test.ts` still expects old spine (blocks default rail policy gate) **or** until publish is explicitly run — ZipOnly with `zones/` is already OK.

## Project zones + configurable orchestrator (2026-11-28) — **current lock**

- Global **orchestrator shell** (OpenCode-first P1–P5): loader, empty hooks until a zone binds.
- **Zone pack `sdlc`:** SRC `zones/sdlc/` + runtime `core/src/zones/sdlc/`; opt-in seed ymls (seedIfAbsent).
- Stages = **profile membership** in `.workflow/flow.yml`, not a global enum. Resolver: task profile → repo default → else block.
- No global «lead» role in AGENTS; use `delegate` / `writes` / `lock` in orchestrator.yml.
- Ledger: `.workflow/ledger/project-zones-orchestrator-2026-11-28.md`.
- **Cursor skills/port SRC landed (2026-12-02, `2b244df`):** thin orchestrator lead rule, zone+profile skills (judge-cli / rail CLI), project `--with-sdlc` seeds. Ledger `.workflow/ledger/cursor-flow-parity-2026-12-02.md`; see `docs/en/status.md`.
- **Process in-repo:** `.workflow/orchestrator.yml` + `flow.yml` after project `--with-sdlc`, not global AGENTS. OpenCode dogfood in this repo = project install (`--target . --with-sdlc`).
- **Deferred:** OMP / DSH parity; **full publish** — policy gate / operator run (Publish above), not missing Cursor SRC.
- **OMP queue (2026-12-02):** `tools/queue_batch*` removed; `core/src/ops/queue-rpc-cli.ts` fail-closed (no OMP spawn); do not recreate fan-out without a new port. Ledger `.workflow/ledger/retire-omp-queue-2026-12-02.md`.

## Macro flow *(superseded as product default — 2026-11-28)*

Docs used to teach a **global always-on spine**. After project zones, that applies only with **zone `sdlc`** and `flow.yml`, not root AGENTS.

Historical default spine: `classify → design(spec) → roadmap → execute → gate → report`.

Stage catalog / generation marker / session drivers — **inside** an installed zone. Cursor skills follow profile membership (judge-cli / rail CLI; no in-session `*_session`). OMP may still show legacy until parity.

- Mechanical design gate = `gate-lint` / judge — red ≠ PASS.
- Task-file is the immutable contract.

## Roles

Canon text: `canon/roles/` → rendered into port `agents/` at install.

producer · critic · explorer · roadmapper · executor. `scaffolder` retired on `spec-roadmap` (legacy only). Domain agent is not canon: consumer overlay + a filled project zonemap entry.

Execute resolve: missing map / empty / unmatched / denied / ambiguous → `executor`; single match → map name. Project rules on `executor` (and any domain actor) beat generic idioms. Produce ≠ decide: worker produces; critic finds; locker per `orchestrator.yml` `lock` (historical: «lead»).

## Rails L1–L3

Raw `git commit|push|merge|reset|clean` denied by hook (narrow GIT_MUT). Use rail CLI / gated tools only (`core/src/rails/cli.ts`): commit → push → merge. L1 zone-check on staged paths. `git add` / checkout / stash etc. are not in the belt.

## Zone-guards (what is live)

| Layer | Live behavior |
|-------|----------------|
| Path / Write | command-hook + adapters; active-zone allow-globs |
| Bash / PS | bridge into core guard (create-only + security floor) before harness regex leftovers |
| Create-only | deny overwrite of existing `.workflow/tasks/<id>.md` |
| PROTECTED | `.git` / `.omp` / `.opencode` (and port-specific) |
| `rm -rf` / PS `-Recurse -Force` | repo-bounded: deny only targets outside repo; piped / no path → deny |
| `by:judge` | zone/grants applied on judge entry |
| Not live (sdlc default) | full SWP belt / lead freeze (bindings off; code may remain behind flags) |
| Not live | full zone-guard rebind design (deferred forever) |

## Restrictions

- **Light containment** — create-only + rails + zone-check + PROTECTED + repo-bounded `rm -rf` and PS recursive-force; missing `.workflow/orchestrator.yml` → empty hook bindings.
- **by:judge** — grants/zone from judge, not freeform.
- **Tasks** — create-only contract files; immutable after authoring.
- **Ports-as-SRC** — edit `ports/<client>/`; project install stamps live `.<client>/` (managed gitignore). Process = tracked `orchestrator.yml` + `flow.yml`. This repo dogfoods OpenCode via project install A; live harness at root is allowed but not committed.

## Ports

| Client | SRC | Consumer dest | Installer |
|--------|-----|----------------|-----------|
| cursor | `ports/cursor/` | `.cursor/` / `~/.cursor` | **live** |
| opencode | `ports/opencode/` | `.opencode/` (+ root `opencode.json`) | **live** |
| omp | `ports/omp/` | (stub) | **retired** 2026-12-02 |
| dsh | `ports/dsh/` | (stub) | **retired** 2026-12-02 |
| claude | `ports/claude/` | (stub) | **retired** 2026-12-02 |

**Installer CLI:** end-user primary = native `aiwf` binary (PATH shim after bootstrap: `setup` | `install` | `uninstall` | `head`); maintainer checkout = `cargo run -p aiwf` or `node tools/aiwf.ts`. Node stays hard-required for render/vendor/head subprocesses. Modes `full|key|soft|yolo`; soft never overwrites existing shared head; uninstall never touches `~/.config/aiwf`. Live: `opencode` | `cursor` | `all`. Rejected: `omp` | `dsh` | `claude` | `codex` | `both`.

**DSH P1 (2026-11-09):** `gated_merge`, `code_search`/`outline`/`callers` (ast-index), `hooks/dsh-telemetry.ts`, `delegation.yml` seed, setup `--flow all` includes dsh.

**DSH P2 (2026-11-09):** `plan`/`synthesize`/`archive_spec`, queue-runner (`DSH_QUEUE`/`AIWF_QUEUE`, best-effort inject), WATCHDOG (doc-only), fan-out unsupported.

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

- **PS 5.1 irm+scriptblock (2026-12-16):** public `irm` keeps a UTF-8 BOM as U+FEFF; the documented path strips it (`TrimStart([char]0xFEFF)`) before `[scriptblock]::Create`. Scriptblock completion uses `return` + `$global:LASTEXITCODE` (caller session stays alive); `-File` still process-exits.

bootstrap downloads `aiworkflow-install.zip` + neighbor sha256, verifies, extracts to a **temp** cache,
syncs payload → stable home (`~/.local/share/aiwf` / `%LOCALAPPDATA%\aiwf` / `$AIWF_HOME`),
installs shim `~/.local/bin/aiwf` (`aiwf.cmd` on Windows), runs setup from stable home,
deletes **temp** cache only on success (stable home kept). On failure retains temp + prints path.
End-user CLI = `aiwf …`, not relative `node tools/aiwf.ts` from `$HOME`.
Does not delete existing `~/.aiworkflow`. Dest is self-contained with vendored `<dest>/core/src`.

### Flow membership

`opencode|cursor|all`. Default `all` = live pair. Retired tokens exit 2.
Harness CLI soft-optional on multi-flow (solo flow hard for that flow).

### Path rewrite (all flavors incl OpenCode)

OpenCode **does** rewrite core paths (stale claim that it skips rewrite because `../lib` is relative is false).
All flavors rewrite to **vendored dest**, not clone/cache.

### Update / uninstall

- **Update** = re-bootstrap latest/pin with sum verify; head preserved; project models seed-if-absent preserved; modelRoles still synced OMP from head.
- **Uninstall** = installer flag: removes managed flavor trees incl vendored core + mirrored canon agents; may clear download cache;
  does **not** remove shared head / OMP modelRoles mirror without explicit head purge; does **not** delete `~/.aiworkflow` or user project seed-if-absent without purge.
