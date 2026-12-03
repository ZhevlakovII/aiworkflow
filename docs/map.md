# Карта репозитория

Продуктовое дерево AI Workflow (нейтральный к харнессу SDLC-слой).

| Путь | Роль |
|------|------|
| `canon/` | SSOT ролей (+ пример `zonemap.yml`, не сеется; `delegation` скелет). Роли → port `agents/` на install/render. |
| `core/` | Движок: рельсы L1–L3, judge/stage, gate-lint, render, command-hook / zone-guards. |
| `tools/` | Node CLI `tools/aiwf.ts` + `tools/install/**`, thin setup/bootstrap shells, адаптеры, шаблоны. |
| `ports/<client>/` | **SRC порта** — live: `opencode`, `cursor`; `ports/omp/`, `ports/dsh/`, `ports/claude/` — пустые RETIRED stubs (2026-12-02). |
| `zones/<id>/` | **Packaging продукта** (manifest + seeds; например `zones/sdlc/`). Не появляется у consumer как папка. Рантайм — `core/src/zones/<id>/`. |
| `.workflow/` | Task-файлы (иммутабельные контракты), ledger, журналы стадий, active-zone (рантайм), `orchestrator.yml` + опционально `flow.yml`. |

## Куда ставит инсталлер

**Два слоя:** (1) опциональный глобальный flavor (`node tools/aiwf.ts install <flavor>` → `~/.omp/agent`, `~/.config/opencode`, …); (2) **project install** `--target <repo>` — штампует `.<client>/` (`.opencode` / `.cursor`) и с `--with-sdlc` сеет трекаемые `.workflow/orchestrator.yml` + `.workflow/flow.yml`. **У consumer нет папки `zones/`** — флоу уже в `.workflow` и дополняет глобальный harness.

Инсталлеры копируют `ports/<client>/` (SRC) → consumer dest. В этом product-checkout живой OpenCode dogfood — project install в корень репо (`--target . --with-sdlc`); root `.opencode/` в gitignore (managed block), SRC только в `ports/opencode/`.

Проектные оверлеи (zonemap, delegation, свои агенты) живут в **consumer**-проекте, не в canon. Пустой zonemap **не** сеется; отсутствие файла нормально → executor. Agent-facing `AGENTS.md` / lead rule — только поведение; карта дерева — этот файл.

## Публичный dist

`publish.ps1` / `publish.sh` whitelist включает `zones/` (installable zone packs) наряду с `canon`, `core`, `ports`, `tools`, живыми `docs/map|status|keys` (+ `docs/en`). `docs/archive/` — не в dist.


## Shared head + runtime dest

- Shared head (models/modelRoles): `AIWF_CONFIG_HOME` → `$XDG_CONFIG_HOME/aiwf` → `~/.config/aiwf`.
- Install dest (each flavor) vendors `core/src` at `<dest>/core/src`; bootstrap cache and `~/.aiworkflow` are not runtime roots.
- Live installer flavors: `opencode` | `cursor` (preset `all`). Retired from UX: `omp` | `dsh` | `claude` | `codex` | `both`. Modes: `full` | `key` | `soft` | `yolo`.
- Uninstall = managed flavor trees only; shared head never purged.
## Orchestrator + process in-repo

Глобальная поверхность — **тонкий orchestrator**: `.workflow/orchestrator.yml` (`delegate`, `writes`, `zones`, `lock`, `handoff`) + loader в `core/src/orchestrator/`. Ключ `zones` — opaque runtime-токен (packaging живёт у нас в `zones/`); пусто → без процессного флоу и пустых hook-bindings.

**Макро-путь не глобальный always-on spine.** Стадии и профили — в repo-local `.workflow/flow.yml` (у `sdlc` — membership: `standard` / `execute_only` / `full`). Без засеянного flow — нет SDLC session-флоу по умолчанию.

Роли канона (producer · critic · explorer · **roadmapper** · executor; `scaffolder` legacy) рендерятся в port agents; кто когда — process + task, не энциклопедия в AGENTS. Исторический spine / generation marker — `docs/keys.md` (часть записей superseded).

## Живые доки

- `docs/map.md` — этот файл (RU SSOT)
- `docs/status.md` — текущий статус продукта
- `docs/keys.md` — ключевые решения
- `docs/en/` — английское зеркало (распределение позже)
- `docs/archive/` — история (ADR, research); только локальный канон, не в публичном dist
