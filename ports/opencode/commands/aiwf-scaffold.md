---
description: "Scaffold-стадия (legacy, sp-adr): scaffold_session; не default path"
---

> Опциональный алиас. Требует zone `sdlc` в `.workflow/orchestrator.yml` + `.workflow/flow.yml` (project install: `--with-sdlc`).

**Legacy.** На `generation: spec-roadmap` тула отказывает — используй roadmap из профиля, если он есть.

1. Прочитай `.workflow/orchestrator.yml` и `.workflow/flow.yml`; резолвь профиль.
2. Если `scaffold` **нет** в стадиях профиля (типично) — **стоп**, если нет явного legacy lever / `sp-adr`.
3. Иначе:

```
scaffold_session(step="begin"|"check"|"done", task="<task-file>")
```

Контекст: $ARGUMENTS