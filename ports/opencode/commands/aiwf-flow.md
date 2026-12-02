---
description: "SDLC-флоу по резолвленному профилю (stages из flow.yml), не глобальный spine"
---

> Опциональный алиас. Требует zone `sdlc` в `.workflow/orchestrator.yml` + `.workflow/flow.yml` (project install: `--with-sdlc`).

1. Прочитай `.workflow/orchestrator.yml` и `.workflow/flow.yml`. Резолвь профиль: `task.profile` → `default` → иначе **стоп** с ошибкой.
2. Выполни **только** стадии из `profiles.<name>.stages` **в том порядке**, для которых в zone есть драйвер. Нет стадии в профиле — не запускай её.
3. На каждую стадию — соответствующий session-тул (`design_session` / `roadmap_session` / `execute_session`; `scaffold_session` — legacy, только если профиль/zone допускает).
4. Judge/preconditions — из zone resolver; не выдумывай обязательный `classify→design→roadmap→execute`.

Контекст запроса: $ARGUMENTS