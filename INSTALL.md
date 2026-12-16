# INSTALL — накат AI Workflow

**Два слоя:** (1) **глобальный** — flavor в shared/config dest; (2) **проектный** — `aiwf install <flavor> --target <repo> [--with-sdlc]` штампует `.<client>/` и с `--with-sdlc` сеет `.workflow/orchestrator.yml` + `.workflow/flow.yml`. У consumer **нет** папки `zones/`.

Live flavors: `opencode`, `cursor` (`--flow all` = оба). Retired: `omp` | `dsh` | `claude` | `codex` | `both`.

## End-user: bootstrap (единственный публичный путь)

Скачивает **native `aiwf` binary** + install zip payload, кладёт CLI в stable home, ставит PATH shim на **бинарник** (не `node tools/aiwf.ts`). **Не** запускай относительный `node tools/aiwf.ts` из `$HOME` для публичного пути.

```bash
curl -fsSL https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.sh | bash
curl -fsSL https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.sh | bash -s -- --yes --flow all
```

```powershell
$b = irm https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.ps1
$b = $b.TrimStart([char]0xFEFF)
& ([scriptblock]::Create($b)) -Yes
& ([scriptblock]::Create($b)) -Flow all -Mode yolo
```

После bootstrap:

| | путь |
|--|--|
| Stable home (mac/linux) | `~/.local/share/aiwf` (или `$AIWF_HOME` / `$XDG_DATA_HOME/aiwf`) |
| Stable home (Windows) | `%LOCALAPPDATA%\aiwf` |
| Shim | `~/.local/bin/aiwf` → `~/.local/share/aiwf/bin/aiwf` (native) |
| Shim (Windows) | `%USERPROFILE%\.local\bin\aiwf.cmd` → `%LOCALAPPDATA%\aiwf\bin\aiwf.exe` |

Добавь `~/.local/bin` (или `%USERPROFILE%\.local\bin`) в `PATH`, затем:

```bash
aiwf setup --mode yolo
aiwf install opencode --target /path/to/repo --with-sdlc
aiwf install cursor --target /path/to/repo --with-sdlc
aiwf install opencode          # global
aiwf uninstall opencode
aiwf head ensure
```

**Node** по-прежнему hard-required на setup (render/vendor/head); это не Node-free продукт.

Обновление = снова bootstrap (перезапишет stable home + shim).

Maintainer checkout: `cargo run -p aiwf -- setup` или `node tools/aiwf.ts setup`.

## Modes

`full` | `key` | `soft` | `yolo` (`-y` / `--yes` → yolo). TTY без `--mode` → `full`. Non-TTY → `yolo`.

Soft-skip (present-only): нет harness CLI/app → skip с warn для **обоих** `opencode` и `cursor`. Abort, если после фильтра не осталось installable (ни один harness не обнаружен при выбранном flow).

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
