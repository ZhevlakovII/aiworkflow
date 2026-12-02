import { registerZonePack } from "../../orchestrator/loader.ts";
import { createSdlcPack } from "./index.ts";

export function ensureSdlcRegistered(): void {
  registerZonePack("sdlc", () => createSdlcPack());
}

ensureSdlcRegistered();