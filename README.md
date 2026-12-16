# AI Workflow

Harness-neutral **orchestrator**. Enforcement в коде на чекпоинтах (рельсы L1–L3, zone-guards, gate-lint) — **enforcement > instruction**, не промпты.

**Живые доки (RU):** [`docs/map.md`](docs/map.md) · [`docs/status.md`](docs/status.md) · [`docs/keys.md`](docs/keys.md). EN → [`docs/en/`](docs/en/).

## Что это

- **Тонкий глобальный shell** — `.workflow/orchestrator.yml` (`delegate`, `writes`, `zones`, `lock`, `handoff`).
- **Процесс в репо** — после project install с `--with-sdlc`: `.workflow/orchestrator.yml` + `.workflow/flow.yml` (+ штамп `.<client>/`). У consumer **нет** папки `zones/`.
- **Ports** — live: `opencode`, `cursor`.

## Установка (end-user)

```bash
curl -fsSL https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.sh | bash -s -- --yes
# затем (PATH: ~/.local/bin):
aiwf install opencode --target . --with-sdlc
# или cursor — см. INSTALL.md
```

```powershell
$b = irm https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.ps1
$b = $b.TrimStart([char]0xFEFF)
& ([scriptblock]::Create($b)) -Yes
aiwf install cursor --target . --with-sdlc
```

Публичный CLI после bootstrap — native **`aiwf`** (PATH shim → `~/.local/share/aiwf/bin/aiwf`), не относительный `node tools/aiwf.ts` из домашней папки. Node остаётся hard-prereq на setup. Подробности: [INSTALL.md](INSTALL.md).

## Продуктовое дерево (наш репо)

| Путь | Роль |
|------|------|
| `canon/` | роли → port agents на install |
| `core/` | рельсы, judge, orchestrator |
| `tools/` | CLI / installers (checkout) |
| `ports/<client>/` | port SRC |
| `zones/<id>/` | packaging → seeds в consumer `.workflow` |
| `.workflow/` | task-контракты, ledger, `orchestrator.yml` + `flow.yml` |

## Инварианты

- Task-file (`.workflow/tasks/<id>.md`) — иммутабельный контракт.
- Сырой `git commit|push|merge` режется guards; коммит через rail / gated tools.
- Produce ≠ decide; locker по `orchestrator.yml` `lock`.
