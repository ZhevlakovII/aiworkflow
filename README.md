# AI Workflow

Harness-neutral **orchestrator** + installable zone packs (default SDLC: `zones/sdlc/`). Enforcement в коде на чекпоинтах (рельсы L1–L3, zone-guards, gate-lint) — **enforcement > instruction**, не промпты.

**Живые доки (RU):** [`docs/map.md`](docs/map.md) · [`docs/status.md`](docs/status.md) · [`docs/keys.md`](docs/keys.md). EN → [`docs/en/`](docs/en/).

## Что это

- **Тонкий глобальный shell** — читай `.workflow/orchestrator.yml` (`delegate`, `writes`, `zones`, `lock`, `handoff`); zone loader в `core/`.
- **Процесс в репо** — после project install с `--with-sdlc`: `.workflow/flow.yml`, профили стадий, SDLC skills/tools из zone pack (не глобальный always-on spine в AGENTS).
- **Ports-as-SRC** — live: `ports/opencode/`, `ports/cursor/`; `omp`/`dsh`/`claude` — RETIRED stubs (2026-12-02). Install: `node tools/aiwf.ts` (`opencode`|`cursor`).

## Установка

Bootstrap (zip+sha256) или из checkout — см. [INSTALL.md](INSTALL.md).

**Запуск flow в своём репо:**
```bash
node tools/aiwf.ts install opencode --target . --with-sdlc
# или cursor — см. INSTALL.md
```

Глобальный optional: `node tools/aiwf.ts setup --mode yolo` / `install <flavor>` без `--target`.

## Продуктовое дерево

| Путь | Роль |
|------|------|
| `canon/` | SSOT ролей → port agents на install |
| `core/` | Рельсы, judge, orchestrator, zones runtime |
| `tools/` | CLI `tools/aiwf.ts`, installers |
| `ports/<client>/` | SRC порта харнесса |
| `zones/<id>/` | Installable zone pack (напр. `sdlc`) |
| `.workflow/` | Task-контракты, ledger; `orchestrator.yml` + `flow.yml` при zone |

## Инварианты

- Task-file (`.workflow/tasks/<id>.md`) — иммутабельный контракт.
- Сырой `git commit|push|merge` режется guards; коммит через rail CLI / gated tools.
- Produce ≠ decide; locker по `orchestrator.yml` `lock`.

## Тесты (выборка)

```bash
node --test tools/install/opencode-flavor.test.ts tools/install/with-sdlc.test.ts
```

Полный набор — см. checkout / CI. Карта и ключи: [`docs/map.md`](docs/map.md), [`docs/keys.md`](docs/keys.md).