/**
 * Repo-bounded recursive delete — deny only when targets resolve outside the
 * repo root (abs escape, `..` out of tree, `/`, `~`, other volume).
 * In-repo targets are allowed. Bash `rm -rf` + PS `Remove-Item -Recurse -Force`
 * share `targetOutsideRepo`; harness zone-guards import from here.
 */
import { normalizePath } from "./path-zone.ts";

/** Same surface as SECURITY_DENY.rm_rf — recursive+force rm. */
export const RM_RF_PATTERN =
  String.raw`\brm\s+(-\w*r\w*f\w*|-\w*f\w*r\w*|-r\s+-f|-f\s+-r|-rf|-fr)\b`;

export const RM_RF_OUTSIDE_MSG =
  "zone-guard: `rm -rf` вне репозитория запрещён (repo-bounded).";

/** Same surface as SECURITY_DENY_POWERSHELL.ps_recursive_force_delete. */
export const PS_RECURSIVE_FORCE_PATTERN =
  String.raw`(?:^|[^\w-])(?:remove-item|ri|rm|rmdir|rd|del|erase)(?![\w-])` +
  String.raw`(?=[^;|\n]*\s-r(?:e(?:c(?:u(?:r(?:s(?:e)?)?)?)?)?)?(?::\S*)?(?=[\s"')}]|$))` +
  String.raw`(?=[^;|\n]*\s-fo(?:r(?:c(?:e)?)?)?(?::\S*)?(?=[\s"')}]|$))`;

export const PS_RECURSIVE_FORCE_OUTSIDE_MSG =
  "zone-guard: `Remove-Item -Recurse -Force` вне репозитория запрещён (repo-bounded).";

const PS_CMDLET_NAMES = new Set([
  "remove-item",
  "ri",
  "rm",
  "rmdir",
  "rd",
  "del",
  "erase",
]);

function stripQuotes(s: string): string {
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1);
  }
  return s;
}

function tokenize(s: string): string[] {
  const out: string[] = [];
  const re = /"[^"]*"|'[^']*'|\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) out.push(m[0]);
  return out;
}

function splitCommaPaths(s: string): string[] {
  return s
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p !== "");
}

function extractPsRecursiveForceTargetsFromSegment(seg: string): string[] {
  const tokens = tokenize(seg.trim());
  const paths: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const bare = stripQuotes(tokens[i] as string).toLowerCase();
    if (PS_CMDLET_NAMES.has(bare)) {
      i += 1;
      break;
    }
    i += 1;
  }
  while (i < tokens.length) {
    const tok = tokens[i] as string;
    const paramMatch = /^-([A-Za-z][\w-]*)(?::([\s\S]*))?$/.exec(tok);
    if (paramMatch) {
      const param = paramMatch[1]!.toLowerCase();
      const inline = paramMatch[2];
      if (param === "path" || param === "literalpath") {
        if (inline !== undefined && inline !== "") {
          paths.push(...splitCommaPaths(stripQuotes(inline)));
        } else {
          i += 1;
          if (i < tokens.length) {
            paths.push(...splitCommaPaths(stripQuotes(tokens[i] as string)));
          }
        }
      } else if (param === "erroraction" || param === "ea") {
        i += 1;
        if (i < tokens.length && !(tokens[i] as string).startsWith("-")) i += 1;
      }
      i += 1;
      continue;
    }
    paths.push(...splitCommaPaths(stripQuotes(tok)));
    i += 1;
  }
  return paths;
}

function segmentIsPsRecursiveForce(seg: string): boolean {
  return new RegExp(PS_RECURSIVE_FORCE_PATTERN, "i").test(seg);
}

/**
 * After each `rm -rf`-class match, collect non-flag path operands until the
 * next shell metacharacter (`;`|`&`).
 */
export function extractRmRfTargets(cmd: string): string[] {
  const targets: string[] = [];
  const re = new RegExp(RM_RF_PATTERN, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(cmd)) !== null) {
    let rest = cmd.slice(m.index + m[0].length);
    const stop = rest.search(/[;|&]/);
    if (stop >= 0) rest = rest.slice(0, stop);
    const tokens = tokenize(rest);
    let afterDoubleDash = false;
    for (const tok of tokens) {
      if (!afterDoubleDash && tok === "--") {
        afterDoubleDash = true;
        continue;
      }
      if (!afterDoubleDash && tok.startsWith("-")) continue;
      targets.push(stripQuotes(tok));
    }
  }
  return targets;
}

function targetOutsideRepo(target: string, repoRoot?: string): boolean {
  const trimmed = target.trim();
  if (!trimmed) return false;
  if (trimmed === "~" || trimmed.startsWith("~/") || trimmed.startsWith("~\\")) {
    return true;
  }
  if (trimmed === "/" || trimmed === "\\") return true;
  if (/^[A-Za-z]:[\\/]*$/.test(trimmed)) return true;

  return normalizePath(trimmed, repoRoot) === null;
}

/** True when `cmd` is `rm -rf`-class AND any target resolves outside repo. */
export function recursiveDeleteEscapesRepo(
  cmd: string,
  repoRoot?: string
): boolean {
  if (!new RegExp(RM_RF_PATTERN).test(cmd)) return false;
  const targets = extractRmRfTargets(cmd);
  if (targets.length === 0) return false;
  for (const t of targets) {
    if (targetOutsideRepo(t, repoRoot)) return true;
  }
  return false;
}

/**
 * True when a PS recursive+force delete should hit security floor: any
 * matching segment has no extractable path (fail-closed) or a path outside
 * repo. In-repo targets only → false (allow at floor).
 */
export function psRecursiveForceEscapesRepo(
  cmd: string,
  repoRoot?: string
): boolean {
  const segments = cmd.split(/[;|]/);
  for (const seg of segments) {
    if (!segmentIsPsRecursiveForce(seg)) continue;
    const targets = extractPsRecursiveForceTargetsFromSegment(seg);
    if (targets.length === 0) return true;
    for (const t of targets) {
      if (targetOutsideRepo(t, repoRoot)) return true;
    }
  }
  return false;
}
