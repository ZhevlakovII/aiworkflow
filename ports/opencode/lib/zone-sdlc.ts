// OpenCode session tools: fail-closed unless zone `sdlc` is loaded (no judge legacy path).
import * as path from "node:path";
import {
  loadOrchestratorConfig,
  ORCHESTRATOR_REL_PATH,
} from "../../../core/src/orchestrator/config.ts";

export type RequireSdlcResult = { ok: true } | { ok: false; error: string };

export function requireSdlcZone(cwd: string): RequireSdlcResult {
  const orchPath = path.join(cwd, ORCHESTRATOR_REL_PATH);
  const loaded = loadOrchestratorConfig(orchPath);
  if (!loaded.ok) {
    return { ok: false, error: loaded.error };
  }
  if (loaded.missing) {
    return {
      ok: false,
      error:
        "sdlc zone required: missing .workflow/orchestrator.yml — " +
        "project install with --with-sdlc or add zones: [sdlc] manually",
    };
  }
  if (!loaded.config.zones.includes("sdlc")) {
    const listed = loaded.config.zones.length ? loaded.config.zones.join(", ") : "[]";
    return {
      ok: false,
      error: `sdlc zone required: orchestrator zones [${listed}] — add 'sdlc' and .workflow/flow.yml`,
    };
  }
  return { ok: true };
}
