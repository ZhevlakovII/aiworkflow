export function stageInProfile(stages: readonly string[], stage: string): boolean {
  return stages.includes(stage);
}

export interface PredecessorCheckInput {
  profileStages: readonly string[];
  targetStage: string;
  hasDesignLock: boolean;
  hasRoadmapDoneOk: boolean;
}

export type PredecessorCheckResult = { ok: true } | { ok: false; error: string };

/**
 * For stage begin: require prior done-markers only when the predecessor stage
 * is listed in the active profile (design-lock / roadmap-done).
 */
export function predecessorsSatisfied(input: PredecessorCheckInput): PredecessorCheckResult {
  const { profileStages, targetStage, hasDesignLock, hasRoadmapDoneOk } = input;

  if (!stageInProfile(profileStages, targetStage)) {
    return { ok: false, error: `stage ${targetStage} not in profile` };
  }

  const designInProfile = stageInProfile(profileStages, "design");
  const roadmapInProfile = stageInProfile(profileStages, "roadmap");

  const needsDesignLock =
    designInProfile &&
    (targetStage === "roadmap" || targetStage === "execute" || targetStage === "scaffold");
  if (needsDesignLock && !hasDesignLock) {
    return { ok: false, error: "no design-lock in design journal" };
  }

  if (targetStage === "execute" && roadmapInProfile && !hasRoadmapDoneOk) {
    return { ok: false, error: "no roadmap-done outcome=ok in roadmap journal" };
  }

  return { ok: true };
}