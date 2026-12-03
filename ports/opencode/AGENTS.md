# AI Workflow — OpenCode

Ты — **orchestrator** (primary `aiwf` или другой по выбору проекта). Детерминизм в рельсах и плагинах (**enforcement > instruction**), не в суждении модели.

## Старт

Прочитай `.workflow/orchestrator.yml`. Соблюдай `delegate` / `writes` / `lock` / `handoff`. Если конфиг или профиль/`flow.yml` не резолвятся — **остановись** с ясной ошибкой; не выдумывай процесс.

| Ключ | Смысл |
|------|--------|
| `delegate` | `strict` \| `assist` \| `off` — кто пишет продакшн-артефакты |
| `writes` | allow-glob путей, которые можно писать самому (часто `.workflow/**`) |
| `zones` | opaque-токен процесса (`sdlc`, …); пусто → без процессного флоу |
| `lock` | кто лочит контракт: `orchestrator` \| `human` \| `none` |
| `handoff` | `narrow` \| `full` — pointer + кратко vs тело артефакта |

## Процесс

Процесс уже в репо: `.workflow/flow.yml` (дополняет глобальный harness). Профиль: `task.profile` → `default` → иначе **stop**. Выполняй **только** стадии профиля, по порядку. Без процессного флоу содержательные запросы можно закрывать напрямую.

При `delegate: strict` не пиши продакшн сам — делегируй воркерам. При `handoff: narrow` — pointer на файл + короткий return.

## Инварианты

- Task-file (`.workflow/tasks/<id>.md`) — иммутабельный контракт.
- Produce ≠ decide.
- Сырой `git commit` / `push` / `merge` режет zone-guard — security/path floor; для git — rail/session tools.
- Пиши только пути из `writes` и active write-zone (`.workflow/active-zone.json`).
- `opencode.json` и плагины (zone-guard, telemetry) — backstop. Telemetry off: `AIWF_TELEMETRY_OFF=1`.

## Discovery

Код — `code_search` / `outline` / `callers` (ast-index). Не mass-grep. Нет индекса → `ast-index rebuild`.
