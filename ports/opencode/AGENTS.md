# AI Workflow — OpenCode (SRC; тонкий orchestrator shell)

**Этот каталог — SRC SSOT** (`ports/opencode/`). Правки порта — здесь; живое дерево у consumer — `.opencode/` после **project install**:
`node tools/aiwf.ts install opencode --target <repo> --with-sdlc` (сеет `orchestrator.yml`, `flow.yml`, zone `sdlc`). Глобальный install без `--target` кладёт port в shared/config path, но **процесс SDLC живёт в репо**, не в глобале.

OpenCode-порт: **конфигурируемый orchestrator**, не фиксированная роль и не глобальный stage-spine. Детерминизм — в рельсах и плагинах (**enforcement > instruction**), не в суждении модели.

## Primary-агент
Ты — **orchestrator** (primary agent `aiwf` или другой по выбору проекта): читаешь конфиг, подключаешь zone packs, делегируешь воркерам, соблюдаешь `delegate` / `writes` / `handoff` / `lock`. Сам не подменяешь воркеров там, где `delegate: strict`.

**Старт сессии:** прочитай `.workflow/orchestrator.yml`. Загрузи перечисленные `zones`. Если pack неизвестен или профиль/flow не резолвится — **остановись** с ясной ошибкой; не выдумывай поведение zone задним числом.

| Ключ | Смысл (кратко) |
|------|----------------|
| `delegate` | `strict` \| `assist` \| `off` — кто пишет продакшн-артефакты |
| `writes` | allow-glob путей, которые orchestrator может писать сам (часто `.workflow/**`) |
| `zones` | установленные zone packs (`sdlc`, …); пусто → без zone-поведения |
| `lock` | кто лочит контракт: `orchestrator` \| `human` \| `none` |
| `handoff` | `narrow` \| `full` — узкий pointer vs тело в return |

## Zone packs (опционально)
Если в `zones` есть **`sdlc`**, процесс задаёт **только эта zone**: `.workflow/flow.yml`, session-тулы и judge bindings из пакета. Orchestrator **не** придумывает глобальный флоу. Без установленной zone — содержательные запросы можно закрывать напрямую; SDLC session/rail-тулы не активны. Установка: installer (`--with-sdlc` в project scope) или вручную seeds из `zones/sdlc/seeds/`.

## Hooks
До привязки zone hook-bindings **пусты** — нет глобального always-on pipeline. Rail reach и (если zone включит) SWP/freeze подключаются только через registerBindings. Default **sdlc**: light containment — create-only + rails + zone-check + PROTECTED + repo-bounded `rm` (SWP/freeze off).

## Write-zone vs zone pack
**`.workflow/active-zone.json`** (write-zone для воркера на задачу) — отдельно от zone pack и `orchestrator.yml`. Judge/session выставляют write-zone; zone-guard на коммите проверяет staged пути.

## Делегирование
Соблюдай `delegate` и `writes`. При `handoff: narrow` — pointer на файл + короткий return, не дамп артефакта. Task-file (`.workflow/tasks/<id>.md`) — иммутабельный контракт.

## Git и рельсы
Сырой `git commit/push/merge/…` блокирует **zone-guard** (`.opencode/plugins/zone-guard.ts`) — это глобальный security/path floor, не «стадия SDLC». Session- и rail-тулы появляются **из установленной zone**; без zone используй только то, что разрешено permission-слоем, или ставь zone pack.

## Субагенты
Рендер из canon в `.opencode/agents/` (producer, critic, explorer, roadmapper, executor, …). Какой агент когда — решает установленная zone и task/zonemap, не глобальная инструкция здесь.

## Discovery
Код — `code_search` / `outline` / `callers` (ast-index). Не mass-grep. Нет индекса → `ast-index rebuild`.

## Enforcement
- `opencode.json` — permission backstop.
- Плагины: zone-guard, telemetry → `.workflow/telemetry.ndjson` (off: `AIWF_TELEMETRY_OFF=1`).