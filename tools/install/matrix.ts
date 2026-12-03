// matrix — live flavor flow expansion + soft-skip/abort policy.
// Contract: AD-flavor-registry + AD-soft-skip-abort-policy (relaxed 2026-12-03:
// default `all` must not abort when only cursor remains / cursor stamps without CLI).

import type { FlavorId } from "./registry.ts";

/** Live installer flavors; default preset `all` equals this set. */
export const LIVE_FLAVORS = ["opencode", "cursor"] as const satisfies readonly FlavorId[];

export type LiveFlavor = (typeof LIVE_FLAVORS)[number];

export class FlowError extends Error {
  readonly exitCode = 2;
  constructor(message: string) {
    super(message);
    this.name = "FlowError";
  }
}

const REJECTED = new Set(["omp", "dsh", "claude", "codex", "both"]);

/**
 * Expand a flow token to flavor ids.
 * `all` → live flavors. Rejects retired omp|dsh|claude|codex|both with FlowError (exit 2).
 */
export function expandFlow(flow: string): FlavorId[] {
  const f = flow.trim().toLowerCase();
  if (!f) throw new FlowError("empty flow");
  if (f === "all") return [...LIVE_FLAVORS];
  if ((LIVE_FLAVORS as readonly string[]).includes(f)) return [f as FlavorId];
  if (REJECTED.has(f)) {
    throw new FlowError(
      `rejected flow '${f}' (retired from installer UX); live: ${LIVE_FLAVORS.join("|")}|all`,
    );
  }
  throw new FlowError(`unknown flow '${f}'; live: ${LIVE_FLAVORS.join("|")}|all`);
}

export type SoftSkipResult = {
  installable: FlavorId[];
  skipped: FlavorId[];
  /** When true, caller must exit non-zero (nothing left to install). */
  abort: boolean;
  reason?: string;
};

/**
 * Soft-skip flavors whose harness CLI is absent.
 * Cursor is always installable when selected (stamps ~/.cursor; CLI/app optional).
 * Abort only when nothing remains installable (e.g. flow=opencode and CLI absent).
 * Default `all` with only cursor → install cursor, skip opencode, no abort.
 */
export function softSkip(
  selected: readonly FlavorId[],
  present: ReadonlySet<string> | readonly string[],
): SoftSkipResult {
  const have = present instanceof Set ? present : new Set(present);
  const installable: FlavorId[] = [];
  const skipped: FlavorId[] = [];
  for (const id of selected) {
    if (id === "cursor" || have.has(id)) installable.push(id);
    else skipped.push(id);
  }
  const abort = selected.length > 0 && installable.length === 0;
  return {
    installable,
    skipped,
    abort,
    reason: abort
      ? "no installable harness after soft-skip (need a present CLI, or include cursor)"
      : undefined,
  };
}
