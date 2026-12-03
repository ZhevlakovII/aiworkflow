---
description: "Execute-стадия (тул execute_session): begin→domain→check→done→gated_commit"
---

> Требует `.workflow/orchestrator.yml` + `.workflow/flow.yml`. Если нет — стоп.

1. Прочитай `.workflow/orchestrator.yml` и `.workflow/flow.yml`; резолвь профиль (`task.profile` → `default` → иначе стоп).
2. Если `execute` **нет** в `profiles.<name>.stages` — **стоп** (profile MISROUTE).
3. Иначе — тул `execute_session`. Предшественники (roadmap-done, design-lock, …) — только то, что требует judge для этого профиля.

```
execute_session(step="begin"|"check"|"done", task="<task-file>")
```

Контекст: $ARGUMENTS
