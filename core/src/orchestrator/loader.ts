import type { BindingRegistry } from "./types.ts";

export interface ZonePackContext {
  cwd: string;
  registry: BindingRegistry;
}

export interface ZonePack {
  id: string;
  registerBindings?(ctx: ZonePackContext): void;
}

type PackFactory = () => ZonePack;

/** Built-in zone pack registry — P1 ships empty; P2 registers `sdlc`. */
const PACK_REGISTRY = new Map<string, PackFactory>();

export function registerZonePack(id: string, factory: PackFactory): void {
  PACK_REGISTRY.set(id, factory);
}

export function clearZonePackRegistryForTest(): void {
  PACK_REGISTRY.clear();
}

export type LoadZonePacksResult =
  | { ok: true; packs: ZonePack[] }
  | { ok: false; error: string };

/**
 * Resolve listed zone ids against the built-in registry. Unknown id → error.
 */
export function loadZonePacks(zoneIds: readonly string[]): LoadZonePacksResult {
  const packs: ZonePack[] = [];
  for (const id of zoneIds) {
    const factory = PACK_REGISTRY.get(id);
    if (!factory) {
      return { ok: false, error: `zone pack not registered: ${id}` };
    }
    packs.push(factory());
  }
  return { ok: true, packs };
}