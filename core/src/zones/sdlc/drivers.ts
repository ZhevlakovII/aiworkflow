/** Stage drivers shipped with the SDLC zone (scaffold is legacy-only). */
export const DRIVER_IDS = ["design", "roadmap", "execute"] as const;
export type DriverId = (typeof DRIVER_IDS)[number];

export const LEGACY_DRIVER_IDS = ["scaffold"] as const;

export function stageHasDriver(stage: string): boolean {
  if ((DRIVER_IDS as readonly string[]).includes(stage)) return true;
  if ((LEGACY_DRIVER_IDS as readonly string[]).includes(stage)) return true;
  return false;
}