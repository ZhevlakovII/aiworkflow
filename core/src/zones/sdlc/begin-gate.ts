import nodePath from "node:path";

import { loadOrchestratorConfig, ORCHESTRATOR_REL_PATH } from "../../orchestrator/config.ts";
import { loadFlowConfig, resolveFlowProfile, type ResolveFlowProfileResult } from "./flow.ts";
import { predecessorsSatisfied, stageInProfile } from "./preconditions.ts";

export type SdlcBeginCommand =
  | "design-begin"
  | "roadmap-begin"
  | "execute-begin"
  | "scaffold-begin";

const COMMAND_TO_STAGE: Record<SdlcBeginCommand, string> = {
  "design-begin": "design",
  "roadmap-begin": "roadmap",
  "execute-begin": "execute",
  "scaffold-begin": "scaffold",
};

export type SdlcBeginPrelude =
  | { kind: "legacy" }
  | { kind: "blocked"; reason: string }
  | { kind: "sdlc"; profile: Extract<ResolveFlowProfileResult, { ok: true }> };

export interface SdlcBeginDeps {
  cwd: string;
  exists(p: string): boolean;
  readFile(p: string): string;
}

export function sdlcBeginPrelude(
  deps: SdlcBeginDeps,
  taskText: string,
  command: SdlcBeginCommand,
): SdlcBeginPrelude {
  const orchPath = nodePath.join(deps.cwd, ORCHESTRATOR_REL_PATH);
  const loaded = loadOrchestratorConfig(orchPath);
  if (!loaded.ok) {
    return { kind: "blocked", reason: loaded.error };
  }
  if (loaded.missing) {
    return { kind: "legacy" };
  }

  if (!loaded.config.zones.includes("sdlc")) {
    const listed = loaded.config.zones.length ? loaded.config.zones.join(", ") : "[]";
    return {
      kind: "blocked",
      reason: `${command} blocked: sdlc zone not loaded (orchestrator zones: ${listed})`,
    };
  }

  const flowLoaded = loadFlowConfig(deps.cwd, deps.exists, deps.readFile);
  if (!flowLoaded.ok) {
    return { kind: "blocked", reason: `${command} blocked: ${flowLoaded.error}` };
  }

  const resolved = resolveFlowProfile({
    cwd: deps.cwd,
    taskText,
    loadFlow: () => flowLoaded,
  });
  if (!resolved.ok) {
    return { kind: "blocked", reason: `${command} blocked: ${resolved.error}` };
  }

  const stage = COMMAND_TO_STAGE[command];
  if (!stageInProfile(resolved.stages, stage)) {
    return {
      kind: "blocked",
      reason: `profile MISROUTE: ${stage} not in profile '${resolved.name}'`,
    };
  }

  return { kind: "sdlc", profile: resolved };
}

export function sdlcPredecessorsBlock(
  profileStages: readonly string[],
  command: SdlcBeginCommand,
  hasDesignLock: boolean,
  hasRoadmapDoneOk: boolean,
): string | null {
  const stage = COMMAND_TO_STAGE[command];
  const check = predecessorsSatisfied({
    profileStages,
    targetStage: stage,
    hasDesignLock,
    hasRoadmapDoneOk,
  });
  if (!check.ok) {
    return `${command} blocked: ${check.error}`;
  }
  return null;
}