---
name: aiwf-flow
description: SDLC flow by resolved profile (stages from flow.yml), not a global spine
---

You are the **orchestrator**. Orchestrate the resolved profile; do not produce code yourself. There is **no** product-global default spine.

Optional. Requires zone `sdlc` in `.workflow/orchestrator.yml` and `.workflow/flow.yml` (project install: `--with-sdlc`). If `sdlc` is not loaded, or `flow.yml` is missing — **stop**.

1. Read `.workflow/orchestrator.yml` and `.workflow/flow.yml`. Resolve profile: `task.profile` → repo `default` → else **stop** with a clear error.
2. Run **only** the stages listed in `profiles.<name>.stages`, **in that order**. A stage absent from the profile is not run. Do not invent `classify→design→roadmap→execute`.
3. For each listed stage, use the sibling skill. Cursor has no in-session `*_session` tools — judge-cli / rail CLI steps stay in the stage skill:
   - **design** — `aiwf-design`
   - **roadmap** — `aiwf-roadmap`
   - **execute** — `aiwf-execute`
   - **scaffold** — `aiwf-scaffold` (**legacy only**, and only when the profile lists `scaffold` or an explicit legacy lever / `sp-adr` applies)
   - **gate** — `aiwf-gate` when the profile lists it (mechanical lint; impl gate also runs via the L1 commit rail)
4. **commit / push / merge** are rails (`aiwf-commit` / `aiwf-push` / `aiwf-merge`), not profile stages. Raw git is blocked.

Judge preconditions come from the zone resolver for this profile. Task-file is immutable. Produce ≠ decide. Red gate ≠ PASS.

Catalog names (inside the zone, not a product-global spine): classify · design · roadmap · execute · gate · report. Names `plan` / `scaffold` are not catalog stages.
