// prereqs — hard/soft CLI probes for live flavors only.
// Contract: SP-exclude-claude-codex-ux — no claude/codex probe or install recipes.

import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";

export type PrereqKind = "hard" | "soft";

export type PrereqProbe = {
  id: string;
  kind: PrereqKind;
  /** CLI binary name on PATH (live flavors only). */
  cli: string;
  present: boolean;
};

/** Live-flavor harness CLIs only — never claude/codex. */
export const LIVE_PREREQ_CLIS = ["opencode", "cursor"] as const;

/** Hard toolchain required for install/render. */
export const HARD_PREREQ_CLIS = ["git", "ast-index", "node"] as const;

function onPath(cmd: string): boolean {
  const probe = process.platform === "win32" ? "where" : "which";
  const r = spawnSync(probe, [cmd], { encoding: "utf8", shell: false });
  return (r.status ?? 1) === 0;
}

function existsAny(paths: readonly string[]): boolean {
  for (const p of paths) {
    if (p && fs.existsSync(p)) return true;
  }
  return false;
}

/** Cursor: PATH `cursor`, macOS Cursor.app, or Windows LocalAppData Cursor.exe. */
export function isCursorPresent(): boolean {
  if (onPath("cursor")) return true;
  const home = process.env.HOME || process.env.USERPROFILE || "";
  if (process.platform === "darwin") {
    return existsAny([
      "/Applications/Cursor.app",
      path.join(home, "Applications", "Cursor.app"),
    ]);
  }
  if (process.platform === "win32") {
    const la = process.env.LOCALAPPDATA || "";
    return existsAny([
      path.join(la, "Programs", "cursor", "Cursor.exe"),
      path.join(la, "Programs", "Cursor", "Cursor.exe"),
    ]);
  }
  return false;
}

/**
 * OpenCode: PATH `opencode`, install-script bin `~/.opencode/bin/opencode`,
 * desktop app (macOS OpenCode.app / Windows Programs), or Linux AppImage/deb paths.
 */
export function isOpencodePresent(): boolean {
  if (onPath("opencode")) return true;
  const home = process.env.HOME || process.env.USERPROFILE || "";
  if (existsAny([path.join(home, ".opencode", "bin", "opencode")])) return true;

  if (process.platform === "darwin") {
    return existsAny([
      "/Applications/OpenCode.app",
      path.join(home, "Applications", "OpenCode.app"),
      "/Applications/OpenCode.app/Contents/MacOS/opencode-cli",
      "/Applications/OpenCode.app/Contents/MacOS/OpenCode",
    ]);
  }
  if (process.platform === "win32") {
    const la = process.env.LOCALAPPDATA || "";
    const pf = process.env.ProgramFiles || "";
    return existsAny([
      path.join(la, "Programs", "OpenCode", "OpenCode.exe"),
      path.join(la, "OpenCode", "OpenCode.exe"),
      path.join(pf, "OpenCode", "OpenCode.exe"),
    ]);
  }
  // linux: deb symlink / user AppImage
  return existsAny([
    "/usr/bin/opencode",
    "/usr/lib/opencode/opencode",
    path.join(home, "Applications", "OpenCode.AppImage"),
  ]);
}

export function isHarnessPresent(id: string): boolean {
  if (id === "cursor") return isCursorPresent();
  if (id === "opencode") return isOpencodePresent();
  return onPath(id);
}

/**
 * Probe hard + soft prerequisites for the installer.
 * Soft = live harness CLIs only (opencode/cursor). No claude/codex/retired omp/dsh.
 */
export async function probePrereqs(_opts?: {
  soft?: boolean;
}): Promise<PrereqProbe[]> {
  const hard: PrereqProbe[] = HARD_PREREQ_CLIS.map((cli) => ({
    id: cli,
    kind: "hard" as const,
    cli,
    present: onPath(cli),
  }));
  const soft: PrereqProbe[] = LIVE_PREREQ_CLIS.map((cli) => ({
    id: cli,
    kind: "soft" as const,
    cli,
    present: isHarnessPresent(cli),
  }));
  return [...hard, ...soft];
}

/** True if probe set contains a present CLI for id. */
export function isCliPresent(probes: readonly PrereqProbe[], id: string): boolean {
  return probes.some((p) => p.id === id && p.present);
}

/** Set of present soft harness ids (for softSkip). */
export function presentHarnessSet(probes: readonly PrereqProbe[]): Set<string> {
  const s = new Set<string>();
  for (const p of probes) {
    if (p.kind === "soft" && p.present) s.add(p.id);
  }
  return s;
}

/** Missing hard prereqs (git, ast-index, node). */
export function missingHard(probes: readonly PrereqProbe[]): string[] {
  return probes.filter((p) => p.kind === "hard" && !p.present).map((p) => p.id);
}
