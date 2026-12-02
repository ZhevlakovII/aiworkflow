import { existsSync, readFileSync } from "node:fs";

import { parse as parseYaml, YamlError } from "../render/yaml.ts";
import type { DelegateMode, HandoffMode, LockMode, OrchestratorConfig } from "./types.ts";

export const ORCHESTRATOR_REL_PATH = ".workflow/orchestrator.yml";

const DELEGATES: readonly DelegateMode[] = ["strict", "assist", "off"];
const LOCKS: readonly LockMode[] = ["orchestrator", "human", "none"];
const HANDOFFS: readonly HandoffMode[] = ["narrow", "full"];

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function defaultOrchestratorConfig(): OrchestratorConfig {
  return {
    delegate: "strict",
    writes: [".workflow/**"],
    zones: [],
    lock: "orchestrator",
    handoff: "narrow",
  };
}

export type ParseOrchestratorResult =
  | { ok: true; config: OrchestratorConfig; warnings: string[] }
  | { ok: false; error: string };

/**
 * Parse orchestrator YAML into a typed config. Malformed shape / invalid enums
 * → fail-closed error. YAML syntax errors propagate as thrown `YamlError`.
 */
export function parseOrchestrator(text: string): ParseOrchestratorResult {
  const warnings: string[] = [];
  const defaults = defaultOrchestratorConfig();

  if (text == null || text.trim() === "") {
    return { ok: true, config: { ...defaults }, warnings };
  }

  let raw: unknown;
  try {
    raw = parseYaml(text);
  } catch (err) {
    const msg = err instanceof YamlError ? err.message : String(err);
    return { ok: false, error: `orchestrator.yml: invalid YAML — ${msg}` };
  }

  if (raw === null || raw === undefined) {
    return { ok: true, config: { ...defaults }, warnings };
  }
  if (!isPlainObject(raw)) {
    return { ok: false, error: "orchestrator.yml: document root must be a mapping" };
  }

  const config: OrchestratorConfig = { ...defaults };

  for (const key of Object.keys(raw)) {
    if (!["delegate", "writes", "zones", "lock", "handoff"].includes(key)) {
      warnings.push(`unknown top-level key '${key}' — ignored`);
    }
  }

  if ("delegate" in raw) {
    const value = raw.delegate;
    if (typeof value === "string" && (DELEGATES as readonly string[]).includes(value)) {
      config.delegate = value as DelegateMode;
    } else {
      return { ok: false, error: `orchestrator.yml: invalid 'delegate' (${JSON.stringify(value)})` };
    }
  }

  if ("lock" in raw) {
    const value = raw.lock;
    if (typeof value === "string" && (LOCKS as readonly string[]).includes(value)) {
      config.lock = value as LockMode;
    } else {
      return { ok: false, error: `orchestrator.yml: invalid 'lock' (${JSON.stringify(value)})` };
    }
  }

  if ("handoff" in raw) {
    const value = raw.handoff;
    if (typeof value === "string" && (HANDOFFS as readonly string[]).includes(value)) {
      config.handoff = value as HandoffMode;
    } else {
      return { ok: false, error: `orchestrator.yml: invalid 'handoff' (${JSON.stringify(value)})` };
    }
  }

  if ("writes" in raw) {
    const value = raw.writes;
    if (!Array.isArray(value) || !value.every((x): x is string => typeof x === "string")) {
      return { ok: false, error: "orchestrator.yml: 'writes' must be a string array" };
    }
    config.writes = [...value];
  }

  if ("zones" in raw) {
    const value = raw.zones;
    if (!Array.isArray(value) || !value.every((x): x is string => typeof x === "string")) {
      return { ok: false, error: "orchestrator.yml: 'zones' must be a string array" };
    }
    config.zones = [...value];
  }

  return { ok: true, config, warnings };
}

export type LoadOrchestratorResult =
  | { ok: true; config: OrchestratorConfig; missing: true; warnings: string[] }
  | { ok: true; config: OrchestratorConfig; missing: false; warnings: string[] }
  | { ok: false; error: string };

/**
 * Load `.workflow/orchestrator.yml` at `path` (caller supplies full path).
 * Missing file → defaults with `missing: true`. Malformed content → `ok: false`.
 */
export function loadOrchestratorConfig(path: string): LoadOrchestratorResult {
  if (!existsSync(path)) {
    return {
      ok: true,
      config: defaultOrchestratorConfig(),
      missing: true,
      warnings: [],
    };
  }
  const text = readFileSync(path, "utf-8");
  const parsed = parseOrchestrator(text);
  if (!parsed.ok) {
    return parsed;
  }
  return { ok: true, config: parsed.config, missing: false, warnings: parsed.warnings };
}