#!/usr/bin/env bash
# bootstrap.sh - thin installer: fetch native aiwf binary, verify, exec `aiwf bootstrap`.
#
#   curl -fsSL .../bootstrap.sh | bash
#   curl -fsSL .../bootstrap.sh | bash -s -- --yes --flow all
#
# Live flows: opencode | cursor | all
# Modes: full | key | soft | yolo (--yes/-y => yolo)
set -euo pipefail

OWNER_REPO="ZhevlakovII/aiworkflow"

show_help() {
  cat <<'EOF'
bootstrap.sh - download + verify native aiwf + setup AI Workflow (macos/linux)

Usage:
  bootstrap.sh [setup-flags...] [--what-if] [-h|--help]

Flow (--flow): opencode | cursor | all  (default: all)

Modes: full | key | soft | yolo  (-y/--yes => yolo)

bash pipe (forward flags):
  curl -fsSL .../bootstrap.sh | bash -s -- --yes --flow cursor

PowerShell (scriptblock; plain | iex cannot forward args):
  $b = irm .../bootstrap.ps1; $b = $b.TrimStart([char]0xFEFF); & ([scriptblock]::Create($b)) -Yes -Flow cursor

PATH shim runs the native aiwf binary (not node tools/aiwf.ts).
Node remains a hard prereq for render/vendor/head during setup.

Release pin: env AIWF_RELEASE = (empty)|latest|<tag>|https://.../aiworkflow-install.zip

--what-if: print plan; do not download or stamp.
EOF
}

WHAT_IF=0
SETUP_ARGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help) show_help; exit 0 ;;
    --what-if|--whatif) WHAT_IF=1 ;;
    *) SETUP_ARGS+=("$1") ;;
  esac
  shift
done

detect_binary_name() {
  local os arch
  os="$(uname -s 2>/dev/null | tr '[:upper:]' '[:lower:]')"
  arch="$(uname -m 2>/dev/null)"
  case "$os/$arch" in
    darwin/arm64|darwin/aarch64) echo "aiwf-aarch64-apple-darwin" ;;
    darwin/x86_64|darwin/amd64) echo "aiwf-x86_64-apple-darwin" ;;
    linux/x86_64|linux/amd64) echo "aiwf-x86_64-unknown-linux-gnu" ;;
    *) echo "ERROR: unsupported OS/arch: $os/$arch" >&2; return 1 ;;
  esac
}

stable_home() {
  if [ -n "${AIWF_HOME:-}" ]; then printf '%s\n' "$AIWF_HOME"; return; fi
  if [ -n "${XDG_DATA_HOME:-}" ]; then printf '%s\n' "${XDG_DATA_HOME}/aiwf"; return; fi
  printf '%s\n' "${HOME}/.local/share/aiwf"
}

resolve_release_base() {
  local pin="${AIWF_RELEASE:-}"
  pin="${pin#"${pin%%[![:space:]]*}"}"
  pin="${pin%"${pin##*[![:space:]]}"}"
  if [ -z "$pin" ] || [ "$pin" = "latest" ]; then
    printf '%s\n' "https://github.com/${OWNER_REPO}/releases/latest/download"
    return 0
  fi
  case "$pin" in
    *://*) echo "ERROR: AIWF_RELEASE URL pin not supported for binary bootstrap; use tag or latest" >&2; return 2 ;;
  esac
  printf '%s\n' "https://github.com/${OWNER_REPO}/releases/download/${pin}"
}

download_file() {
  local url="$1" out="$2"
  echo "  GET $url" >&2
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL --retry 3 -o "$out" "$url"
  elif command -v wget >/dev/null 2>&1; then
    wget -q -O "$out" "$url"
  else
    echo "ERROR: need curl or wget" >&2
    return 1
  fi
}

published_sum() {
  local f="$1"
  local hex
  hex="$(tr -d '\r' <"$f" | head -n 1 | awk '{print tolower($1)}')"
  if ! printf '%s' "$hex" | grep -Eq '^[0-9a-f]{64}$'; then
    echo "ERROR: bad sha256 sidecar: $f" >&2
    return 1
  fi
  printf '%s\n' "$hex"
}

sha256_file() {
  local f="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$f" | awk '{print tolower($1)}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$f" | awk '{print tolower($1)}'
  else
    echo "ERROR: need sha256sum or shasum" >&2
    return 1
  fi
}

install_shim() {
  local bin="$1"
  local bindir="${HOME}/.local/bin"
  local shim="${bindir}/aiwf"
  mkdir -p "$bindir"
  cat >"$shim" <<EOF
#!/bin/sh
exec "$bin" "\$@"
EOF
  chmod +x "$shim"
  printf '%s\n' "$shim"
}

BIN_NAME="$(detect_binary_name)" || exit 2
BASE="$(resolve_release_base)" || exit 2
STABLE="$(stable_home)"
BIN_URL="${BASE}/${BIN_NAME}"
SHA_URL="${BASE}/${BIN_NAME}.sha256"
BIN_PATH="${STABLE}/bin/aiwf"

echo "== AI Workflow bootstrap (thin) =="
echo "binary:  ${BIN_NAME}"
echo "url:     ${BIN_URL}"
echo "stable:  ${STABLE}"

if [ "$WHAT_IF" -eq 1 ]; then
  echo "WhatIf: download+verify ${BIN_NAME}, install shim → ${BIN_PATH}, run aiwf bootstrap …"
  exit 0
fi

CACHE="$(mktemp -d "${TMPDIR:-/tmp}/aiwf-bootstrap.XXXXXX")"
cleanup() { rm -rf "$CACHE" 2>/dev/null || true; }
trap cleanup EXIT

if [ -n "${AIWF_BINARY:-}" ] && [ -f "${AIWF_BINARY}" ]; then
  echo "using AIWF_BINARY=${AIWF_BINARY}"
  mkdir -p "${STABLE}/bin"
  cp -f "${AIWF_BINARY}" "${BIN_PATH}"
  chmod +x "${BIN_PATH}"
else
  mkdir -p "$CACHE"
  if ! download_file "$BIN_URL" "$CACHE/$BIN_NAME"; then
    echo "ERROR: binary download failed" >&2
    exit 1
  fi
  if ! download_file "$SHA_URL" "$CACHE/${BIN_NAME}.sha256"; then
    echo "ERROR: sha sidecar download failed" >&2
    exit 1
  fi
  EXPECTED="$(published_sum "$CACHE/${BIN_NAME}.sha256")" || exit 1
  ACTUAL="$(sha256_file "$CACHE/$BIN_NAME")" || exit 1
  if [ "$ACTUAL" != "$EXPECTED" ]; then
    echo "ERROR: SHA-256 mismatch for binary" >&2
    exit 1
  fi
  mkdir -p "${STABLE}/bin"
  cp -f "$CACHE/$BIN_NAME" "$BIN_PATH"
  chmod +x "$BIN_PATH"
fi

SHIM="$(install_shim "$BIN_PATH")"
echo "shim:    ${SHIM}"

# Bare pipe cheat-sheet is printed by `aiwf bootstrap` on non-TTY when no flags.
set +e
if [ -r /dev/tty ]; then
  "$BIN_PATH" bootstrap -- "${SETUP_ARGS[@]}" </dev/tty
else
  "$BIN_PATH" bootstrap -- "${SETUP_ARGS[@]}" </dev/null
fi
rc=$?
set -e
exit "$rc"