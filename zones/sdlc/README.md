# SDLC zone pack

Installable zone that wires stage flow (design / roadmap / execute) through repo-local `.workflow/flow.yml` profiles. The global orchestrator loads `zones: [sdlc]` and registers hook bindings: **railReach** on; **sessionWriteProtected** / **leadFreeze** off (light containment — create-only + rails + zone-check + PROTECTED + repo-bounded `rm`).

**Runtime:** `core/src/zones/sdlc/` (resolver, preconditions, hook registration). **SRC layout:** this directory (`manifest`, `seeds/`).

Seeds under `seeds/` are copied into a consumer repo on opt-in install (`orchestrator.yml` + `flow.yml`). Profile membership—not a hardcoded spine—decides which judge stage begins are valid and which predecessor journals are required.