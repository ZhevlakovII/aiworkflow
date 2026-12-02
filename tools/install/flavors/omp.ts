// omp flavor — RETIRED (2026-12-02). Live installer: opencode + cursor only.
import type { FlavorSpec } from "../registry.ts";
import type { InstallCtx } from "../common.ts";

export type FlavorInstallOpts = InstallCtx & { spec: FlavorSpec };

const MSG =
  "omp port retired (2026-12-02). TODO: recreate ports/omp. Live: node tools/aiwf.ts install opencode|cursor";

export async function installFlavor(_opts: FlavorInstallOpts): Promise<number> {
  console.error(MSG);
  return 1;
}

export async function uninstallFlavor(_opts: FlavorInstallOpts): Promise<number> {
  console.error(MSG);
  return 1;
}