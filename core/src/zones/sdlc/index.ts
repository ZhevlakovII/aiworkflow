import type { ZonePack } from "../../orchestrator/loader.ts";

export function createSdlcPack(): ZonePack {
  return {
    id: "sdlc",
    registerBindings(ctx) {
      // Light containment: create-only + rails stay; full SWP / lead freeze off.
      ctx.registry.register({
        sessionWriteProtected: false,
        leadFreeze: false,
        railReach: true,
      });
    },
  };
}