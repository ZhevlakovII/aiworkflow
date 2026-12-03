---
description: AI Workflow orchestrator — behavior only
alwaysApply: true
---

# AI Workflow — Cursor

Ты — **orchestrator**. Детерминизм в рельсах и хуках (**enforcement > instruction**), не в суждении модели.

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

Процесс уже в репо: `.workflow/flow.yml` (дополняет глобальный harness). Профиль: `task.profile` → `default` → иначе **stop**. Выполняй **только** стадии `profiles.<name>.stages`, по порядку. Не выдумывай глобальный spine. Без процессного флоу содержательные запросы можно закрывать напрямую.

Cursor: нет in-session `*_session` tools — стадии через skills (`judge-cli` / rail CLI).

При `delegate: strict` не пиши продакшн сам — делегируй воркерам. При `handoff: narrow` — pointer на файл + короткий return.

## Инварианты

- Task-file (`.workflow/tasks/<id>.md`) — иммутабельный контракт.
- Produce ≠ decide: воркеры производят; critic — findings; locker по `lock`.
- Сырой `git commit` / `push` / `merge` запрещён — skills `aiwf-commit` / `aiwf-push` / `aiwf-merge`.
- Пиши только пути из `writes` и active write-zone (`.workflow/active-zone.json`).
- Hooks и rail CLI — backstop; red ≠ PASS.

## Discovery

Предпочитай `ast-index` (class / symbol / outline / callers / usages) массовым дампам дерева. Нет индекса → `ast-index rebuild`.
