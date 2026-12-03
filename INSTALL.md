# INSTALL — накат AI Workflow

**Два слоя установки:** (1) **глобальный** (опционально) — flavor в shared/config dest; (2) **проектный** — `install <flavor> --target <repo> [--with-sdlc]` штампует harness в `.<client>/` и с `--with-sdlc` сеет/трекает `.workflow/orchestrator.yml` + `.workflow/flow.yml`. **У consumer не появляется папка `zones/`** — SDLC-процесс уже в `.workflow` (профили в `flow.yml`) и дополняет глобальный harness. Pack `zones/sdlc/` живёт только в product-репо.

Один installer, **два live flavor**: `opencode`, `cursor`. Выбор: `--flow` / `-Flow`. Первичный CLI: `node tools/aiwf.ts`.

| flavor | подложка | куда ставится | как включается |
|--------|----------|---------------|----------------|
| `opencode` | OpenCode | глобал `~/.config/opencode/` (или `$XDG_CONFIG_HOME/opencode`) | `--flow opencode` |
| `cursor` | Cursor | глобал `~/.cursor/` | `--flow cursor` |
| `all` (**дефолт**) | оба live | все доступные | без флага / `--flow all` |

**Retired (exit 2):** `omp` | `dsh` | `claude` | `codex` | `both` — порты `ports/omp|dsh|claude` пустые stubs; воссоздавать при необходимости.

Ключи: [docs/keys.md](docs/keys.md). Статус: [docs/status.md](docs/status.md).

> A3 §2.5: все flavor вендорят `core/src` в `<dest>/core/src` и rewrite на dest — не клон/кэш.

**Shared head** resolve: `AIWF_CONFIG_HOME` → `$XDG_CONFIG_HOME/aiwf` → `~/.config/aiwf` (Windows profile `.config/aiwf`, не %APPDATA%).
Файлы: `models.yml` + `config.yml` только `modelRoles`. Библиотека: `tools/head/`. Uninstall **никогда** не трогает shared head.

## Modes

Взаимоисключающие: `full` | `key` | `soft` | `yolo` (`-y` / `--yes` → yolo).

| Mode | Prompts | Head / roles | Absent CLI |
|------|---------|--------------|------------|
| `full` | flavors, scope, … | interactive | soft-skip |
| `key` | flavors + scope | YOLO defaults for roles | soft-skip |
| `soft` | none | vendor+render+mirror; **never** overwrite existing models.yml/modelRoles; seed head only if absent | soft-skip |
| `yolo` | zero | seed head if-absent; default-roles only if empty | soft-skip |

TTY без `--mode` → `full`. Non-TTY без флага → `yolo`.

Soft-skip absent harness CLI; **cursor-only** selection OK; abort если selected non-cursor set пуст после skip.

## 1. Prerequisites

| Компонент | Зачем |
|-----------|------|
| git, ast-index, node | hard-required |
| opencode / cursor | soft harness (PATH; Cursor также Windows `Cursor.exe`) |
| PS 5.1+ or bash | thin bootstrap/setup shells |

## 2. Установка

### 2.0 Bootstrap (не clone-root)

bootstrap.ps1/sh: download zip+sha256 → verify → extract cache → `node tools/aiwf.ts setup …` → delete cache on success.

```bash
curl -fsSL https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.sh | bash
curl -fsSL .../bootstrap.sh | bash -s -- --yes --flow all
```

```powershell
irm https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.ps1 | iex
$b = irm https://raw.githubusercontent.com/ZhevlakovII/aiworkflow/main/bootstrap.ps1
& ([scriptblock]::Create($b)) -Yes
& ([scriptblock]::Create($b)) -Flow all -Mode yolo
```

### 2.0b setup from checkout

```powershell
node tools/aiwf.ts setup --mode yolo
node tools/aiwf.ts setup --mode yolo --check
powershell -ExecutionPolicy Bypass -File tools/setup.ps1 -Yes -Flow all
```

```bash
node tools/aiwf.ts setup --mode yolo
bash tools/setup.sh --yes --flow all
```

### 2.1 Per-flavor

**Project flow (рекомендуется для разработки с SDLC в репо):**
```bash
node tools/aiwf.ts install opencode --target /path/to/repo --with-sdlc
node tools/aiwf.ts install cursor --target /path/to/repo --with-sdlc
```

**Глобальный / без zone:**
```bash
node tools/aiwf.ts install opencode
node tools/aiwf.ts install cursor
bash tools/install-opencode.sh
bash tools/install-cursor.sh
```

Thin shells `tools/install.ps1` (omp) and `tools/install-dsh.*` print **retired** and exit 2.

### 2.2 Uninstall (managed only)

```bash
node tools/aiwf.ts uninstall opencode
node tools/aiwf.ts uninstall all --check
```

Removes managed flavor trees + vendored core. **Never** deletes `~/.config/aiwf` (shared head).

### 2.3 Head

```bash
node tools/aiwf.ts head ensure
node tools/aiwf.ts head resolve
```

## 3. Soft / KeepAgents / MIR

- Soft mode: never overwrite existing shared head; may seed if entirely absent.
- KeepAgents: never overwrite existing `agents/*.md` at dest.
- Cursor overlay vs OpenCode MIR — see flavor registry in `tools/install/registry.ts`.