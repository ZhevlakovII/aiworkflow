---
description: "SDLC-флоу по резолвленному профилю (stages из flow.yml)"
---

> Требует `.workflow/orchestrator.yml` + `.workflow/flow.yml`. Если нет — стоп.

1. Прочитай `.workflow/orchestrator.yml` и `.workflow/flow.yml`. Резолвь профиль: `task.profile` → `default` → иначе **стоп** с ошибкой.
2. Выполни **только** стадии из `profiles.<name>.stages` **в том порядке**. Нет стадии в профиле — не запускай её.
3. На каждую стадию — соответствующий session-тул (`design_session` / `roadmap_session` / `execute_session`; `scaffold_session` — legacy, только если профиль допускает).
4. Не выдумывай обязательный `classify→design→roadmap→execute`.

Контекст запроса: $ARGUMENTS
