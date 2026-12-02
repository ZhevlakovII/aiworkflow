import nodePath from "node:path";

import "../zones/sdlc/register.ts";
import { loadOrchestratorConfig, ORCHESTRATOR_REL_PATH } from "./config.ts";
import { loadZonePacks } from "./loader.ts";
import type { BindingRegistry, HookBindings } from "./types.ts";
export type { HookBindings };

export const LEGACY_HOOK_BINDINGS: HookBindings = {
  sessionWriteProtected: true,
  leadFreeze: true,
  railReach: true,
};

export const EMPTY_HOOK_BINDINGS: HookBindings = {
  sessionWriteProtected: false,
  leadFreeze: false,
  railReach: false,
};

export function createBindingRegistry(): BindingRegistry {
  const entries: Partial<HookBindings>[] = [];
  return {
    register(bindings: Partial<HookBindings>) {
      entries.push(bindings);
    },
    merge(): HookBindings {
      if (entries.length === 0) {
        return { ...EMPTY_HOOK_BINDINGS };
      }
      return {
        sessionWriteProtected: entries.some((e) => e.sessionWriteProtected === true),
        leadFreeze: entries.some((e) => e.leadFreeze === true),
        railReach: entries.some((e) => e.railReach === true),
      };
    },
  };
}

export interface ResolveHookBindingsDeps {
  loadOrchestrator: (absPath: string) => ReturnType<typeof loadOrchestratorConfig>;
  loadPacks: typeof loadZonePacks;
}

export type ResolveHookBindingsResult = {
  bindings: HookBindings;
  warnings: string[];
};

/**
 * Resolve hook bindings from orchestrator config + installed zone packs.
 * Missing orchestrator file → **EMPTY** (no zone bind → no SWP/freeze).
 * Present file with `zones: []` → EMPTY. Load failures → EMPTY + warnings.
 * Installed zone packs may register partial bindings (OR-merge).
 */
export function resolveHookBindings(
  cwd: string,
  deps?: Partial<ResolveHookBindingsDeps>
): ResolveHookBindingsResult {
  const warnings: string[] = [];
  const loadOrchestrator = deps?.loadOrchestrator ?? loadOrchestratorConfig;
  const loadPacks = deps?.loadPacks ?? loadZonePacks;

  const configPath = nodePath.join(cwd, ORCHESTRATOR_REL_PATH);
  const loaded = loadOrchestrator(configPath);

  if (!loaded.ok) {
    warnings.push(loaded.error);
    return { bindings: { ...EMPTY_HOOK_BINDINGS }, warnings };
  }

  if (loaded.missing) {
    return { bindings: { ...EMPTY_HOOK_BINDINGS }, warnings: loaded.warnings };
  }

  if (loaded.warnings.length > 0) {
    warnings.push(...loaded.warnings);
  }

  const { zones } = loaded.config;
  if (zones.length === 0) {
    return { bindings: { ...EMPTY_HOOK_BINDINGS }, warnings };
  }

  const packResult = loadPacks(zones);
  if (!packResult.ok) {
    warnings.push(packResult.error);
    return { bindings: { ...EMPTY_HOOK_BINDINGS }, warnings };
  }

  const registry = createBindingRegistry();
  for (const pack of packResult.packs) {
    pack.registerBindings?.({ cwd, registry });
  }

  return { bindings: registry.merge(), warnings };
}