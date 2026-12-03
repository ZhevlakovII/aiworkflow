# INSTALL — накат AI Workflow

**Два слоя:** (1) **глобальный** — flavor в shared/config dest; (2) **проектный** — `aiwf install <flavor> --target <repo> [--with-sdlc]` штампует `.<client>/` и с `--with-sdlc` сеет `.workflow/orchestrator.yml` + `.workflow/flow.yml`. У consumer **нет** папки `zones/`.

Live flavors: `opencode`, `cursor` (`--flow all` = оба). Retired: `omp` | `dsh` | `claude` | `codex` | `both`.

## End-user: bootstrap (единственный публичный путь)

Скачивает release zip, кладёт CLI в stable home, ставит shim `aiwf`. **Не** запускай относительный `node tools/aiwf.ts` из `$HOME` — файла там нет.

```bash
curl -fsSL https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.sh | bash
curl -fsSL https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.sh | bash -s -- --yes --flow all
```

```powershell
$b = irm https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.ps1
& ([scriptblock]::Create($b)) -Yes
& ([scriptblock]::Create($b)) -Flow all -Mode yolo
```

После bootstrap:

| | путь |
|--|--|
| Stable home (mac/linux) | `~/.local/share/aiwf` (или `$AIWF_HOME` / `$XDG_DATA_HOME/aiwf`) |
| Stable home (Windows) | `%LOCALAPPDATA%\aiwf` |
| Shim | `~/.local/bin/aiwf` / `%USERPROFILE%\.local\bin\aiwf.cmd` |

Добавь `~/.local/bin` (или `%USERPROFILE%\.local\bin`) в `PATH`, затем:

```bash
aiwf setup --mode yolo
aiwf install opencode --target /path/to/repo --with-sdlc
aiwf install cursor --target /path/to/repo --with-sdlc
aiwf install opencode          # global
aiwf uninstall opencode
aiwf head ensure
```

Эквивалент без shim: `node ~/.local/share/aiwf/tools/aiwf.ts …` (Windows: `%LOCALAPPDATA%\aiwf\tools\aiwf.ts`).

Обновление = снова bootstrap (перезапишет stable home + shim).

## Modes

`full` | `key` | `soft` | `yolo` (`-y` / `--yes` → yolo). TTY без `--mode` → `full`. Non-TTY → `yolo`.

Soft-skip: нет OpenCode (PATH / `~/.opencode/bin` / `OpenCode.app`) → skip с warn. **Cursor** при выборе всегда ставится (stamp `~/.cursor`; CLI/app optional; macOS: `Cursor.app`). Abort только если ставить нечего (например `--flow opencode` без app/CLI).

## Prerequisites

| Компонент | Зачем |
|-----------|------|
| git, ast-index, node | hard-required |
| opencode / cursor | soft harness |
| PS 5.1+ or bash | bootstrap shells |

Shared head: `AIWF_CONFIG_HOME` → `$XDG_CONFIG_HOME/aiwf` → `~/.config/aiwf`. Uninstall **никогда** не трогает shared head.

## From product checkout (maintainers)

Только из корня клона AIWorkflow:

```bash
node tools/aiwf.ts setup --mode yolo
node tools/aiwf.ts install cursor --target . --with-sdlc
```

```powershell
node tools/aiwf.ts setup --mode yolo
powershell -ExecutionPolicy Bypass -File tools/setup.ps1 -Yes -Flow all
```

Thin shells `tools/install.ps1` / `tools/install-dsh.*` — retired, exit 2.
