---
description: "Roadmap-стадия (тул roadmap_session): begin→roadmapper→check→done→gated_commit"
---

> Опциональный алиас. Требует zone `sdlc` в `.workflow/orchestrator.yml` + `.workflow/flow.yml` (project install: `--with-sdlc`).

1. Прочитай `.workflow/orchestrator.yml` и `.workflow/flow.yml`; резолвь профиль (`task.profile` → `default` → иначе стоп).
2. Если `roadmap` **нет** в `profiles.<name>.stages` — **стоп** (profile MISROUTE).
3. Иначе — тул `roadmap_session`. Предшественники (например design-lock) проверяет judge по профилю, не глобальный spine.

```
roadmap_session(step="begin"|"check"|"done", task="<task-file>")
```

Контекст: $ARGUMENTS