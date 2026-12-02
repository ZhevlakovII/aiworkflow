export type DelegateMode = "strict" | "assist" | "off";
export type LockMode = "orchestrator" | "human" | "none";
export type HandoffMode = "narrow" | "full";

export interface OrchestratorConfig {
  delegate: DelegateMode;
  writes: string[];
  zones: string[];
  lock: LockMode;
  handoff: HandoffMode;
}

export interface HookBindings {
  /** Apply session-write-protected / enforcement_paths operator pre-write checks. */
  sessionWriteProtected: boolean;
  /** Apply execute-stage lead freeze after SWP. */
  leadFreeze: boolean;
  /** Apply rail reach policy from zone bindings (reserved; P2). */
  railReach: boolean;
}

export interface BindingRegistry {
  register(bindings: Partial<HookBindings>): void;
  merge(): HookBindings;
}