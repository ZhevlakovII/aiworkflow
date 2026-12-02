import { existsSync, readFileSync } from "node:fs";
import nodePath from "node:path";

import { scalarField } from "../../design/task-zone.ts";
import { parse as parseYaml, YamlError } from "../../render/yaml.ts";
import { stageHasDriver } from "./drivers.ts";

export const FLOW_REL_PATH = ".workflow/flow.yml";

export interface FlowProfile {
  stages: string[];
  critic?: string | boolean;
}

export interface FlowConfig {
  default?: string;
  profiles: Record<string, FlowProfile>;
  class_map?: Record<string, string>;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export type LoadFlowResult = { ok: true; config: FlowConfig } | { ok: false; error: string };

export function parseFlowConfig(text: string): LoadFlowResult {
  let raw: unknown;
  try {
    raw = parseYaml(text);
  } catch (err) {
    const msg = err instanceof YamlError ? err.message : String(err);
    return { ok: false, error: `flow.yml: invalid YAML — ${msg}` };
  }

  if (raw === null || raw === undefined) {
    return { ok: false, error: "flow.yml: empty document" };
  }
  if (!isPlainObject(raw)) {
    return { ok: false, error: "flow.yml: document root must be a mapping" };
  }

  const profilesRaw = raw.profiles;
  if (!isPlainObject(profilesRaw) || Object.keys(profilesRaw).length === 0) {
    return { ok: false, error: "flow.yml: 'profiles' must be a non-empty mapping" };
  }

  const profiles: Record<string, FlowProfile> = {};
  for (const [name, prof] of Object.entries(profilesRaw)) {
    if (!isPlainObject(prof)) {
      return { ok: false, error: `flow.yml: profile '${name}' must be a mapping` };
    }
    const stagesRaw = prof.stages;
    if (!Array.isArray(stagesRaw) || !stagesRaw.every((s): s is string => typeof s === "string")) {
      return { ok: false, error: `flow.yml: profile '${name}' stages must be a string array` };
    }
    const entry: FlowProfile = { stages: [...stagesRaw] };
    if ("critic" in prof) {
      const c = prof.critic;
      if (typeof c === "string" || typeof c === "boolean") {
        entry.critic = c;
      } else {
        return { ok: false, error: `flow.yml: profile '${name}' critic must be string or boolean` };
      }
    }
    profiles[name] = entry;
  }

  let defaultName: string | undefined;
  if ("default" in raw) {
    const d = raw.default;
    if (typeof d !== "string" || d.trim() === "") {
      return { ok: false, error: "flow.yml: 'default' must be a non-empty string" };
    }
    defaultName = d.trim();
  }

  let class_map: Record<string, string> | undefined;
  if ("class_map" in raw && raw.class_map !== undefined) {
    const cm = raw.class_map;
    if (!isPlainObject(cm)) {
      return { ok: false, error: "flow.yml: 'class_map' must be a mapping" };
    }
    class_map = {};
    for (const [k, v] of Object.entries(cm)) {
      if (typeof v !== "string" || v.trim() === "") {
        return { ok: false, error: `flow.yml: class_map['${k}'] must be a non-empty string` };
      }
      class_map[k] = v.trim();
    }
  }

  const config: FlowConfig = { profiles };
  if (defaultName !== undefined) config.default = defaultName;
  if (class_map !== undefined) config.class_map = class_map;
  return { ok: true, config };
}

export function loadFlowConfig(
  cwd: string,
  exists: (p: string) => boolean,
  readFile: (p: string) => string,
): LoadFlowResult {
  const path = nodePath.join(cwd, FLOW_REL_PATH);
  if (!exists(path)) {
    return { ok: false, error: "flow.yml missing (sdlc zone requires .workflow/flow.yml)" };
  }
  const text = readFile(path);
  return parseFlowConfig(text);
}

export type ResolveFlowProfileResult =
  | { ok: true; name: string; stages: string[]; critic?: string | boolean }
  | { ok: false; error: string };

export interface ResolveFlowProfileInput {
  cwd: string;
  taskText: string;
  loadFlow?: (cwd: string) => LoadFlowResult;
}

export function resolveFlowProfile(input: ResolveFlowProfileInput): ResolveFlowProfileResult {
  const loadFlow =
    input.loadFlow ??
    ((cwd: string) => loadFlowConfig(cwd, existsSync, (p) => readFileSync(p, "utf-8")));

  const flowResult = loadFlow(input.cwd);
  if (!flowResult.ok) {
    return flowResult;
  }
  const flow = flowResult.config;

  let profileName: string | undefined;
  const fromTask = (scalarField(input.taskText, "profile") || "").trim();
  if (fromTask) {
    profileName = fromTask;
  } else if (flow.class_map) {
    const cls = (scalarField(input.taskText, "class") || "").trim().toLowerCase();
    if (cls && flow.class_map[cls]) {
      profileName = flow.class_map[cls];
    }
  }
  if (!profileName && flow.default) {
    profileName = flow.default;
  }
  if (!profileName) {
    return { ok: false, error: "no profile" };
  }

  const profile = flow.profiles[profileName];
  if (!profile) {
    return { ok: false, error: `unknown profile: ${profileName}` };
  }

  for (const stage of profile.stages) {
    if (!stageHasDriver(stage)) {
      return { ok: false, error: `no driver for stage: ${stage}` };
    }
  }

  const out: ResolveFlowProfileResult & { ok: true } = {
    ok: true,
    name: profileName,
    stages: [...profile.stages],
  };
  if (profile.critic !== undefined) {
    out.critic = profile.critic;
  }
  return out;
}