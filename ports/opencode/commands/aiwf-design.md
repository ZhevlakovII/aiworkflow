---
description: "Design-стадия (тул design_session): begin→producer→gate→critic→lock→gated_commit"
---

> Требует `.workflow/orchestrator.yml` + `.workflow/flow.yml`. Если нет — стоп.

1. Прочитай `.workflow/orchestrator.yml` и `.workflow/flow.yml`; резолвь профиль (`task.profile` → `default` → иначе стоп).
2. Если `design` **нет** в `profiles.<name>.stages` — **стоп** (profile MISROUTE).
3. Иначе запусти in-session драйвер — тул `design_session` (шаги и spawn producer/critic — внутри тула; модели тула не вызываются напрямую).

```
design_session(step="begin"|"gate"|"critic-record"|"lock", task="<task-file>", findings?)
```

Контекст: $ARGUMENTS
