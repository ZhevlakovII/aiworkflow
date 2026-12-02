import { pathMatches } from "../classify/path-zone.ts";
import type { OrchestratorConfig } from "./types.ts";

/**
 * Whether the orchestrator may write `repoRelativePath` itself (not via worker).
 * `strict` → only paths matching `writes`; `assist` / `off` → any path (hooks still apply).
 */
export function orchestratorMaySelfWrite(config: OrchestratorConfig, repoRelativePath: string): boolean {
  if (config.delegate === "strict") {
    return pathMatches(repoRelativePath, config.writes);
  }
  return true;
}