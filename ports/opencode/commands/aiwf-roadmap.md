---
description: "Roadmap-стадия (тул roadmap_session): begin→roadmapper→check→done→gated_commit"
---

> Требует `.workflow/orchestrator.yml` + `.workflow/flow.yml`. Если нет — стоп.

1. Прочитай `.workflow/orchestrator.yml` и `.workflow/flow.yml`; резолвь профиль (`task.profile` → `default` → иначе стоп).
2. Если `roadmap` **нет** в `profiles.<name>.stages` — **стоп** (profile MISROUTE).
3. Иначе — тул `roadmap_session`. Предшественники (например design-lock) проверяет judge по профилю.

```
roadmap_session(step="begin"|"check"|"done", task="<task-file>")
```

Контекст: $ARGUMENTS
