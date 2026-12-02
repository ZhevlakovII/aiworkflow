import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import nodePath from "node:path";

import {
  defaultOrchestratorConfig,
  loadOrchestratorConfig,
  ORCHESTRATOR_REL_PATH,
  parseOrchestrator,
} from "../src/orchestrator/config.ts";
import {
  EMPTY_HOOK_BINDINGS,
  resolveHookBindings,
} from "../src/orchestrator/bindings.ts";
import { loadZonePacks } from "../src/orchestrator/loader.ts";
import { orchestratorMaySelfWrite } from "../src/orchestrator/delegate.ts";

function makeTmp(): string {
  return mkdtempSync(nodePath.join(tmpdir(), "aiwf-orchestrator-"));
}

function writeOrchestrator(dir: string, body: string): void {
  const wf = nodePath.join(dir, ".workflow");
  mkdirSync(wf, { recursive: true });
  writeFileSync(nodePath.join(wf, "orchestrator.yml"), body, "utf-8");
}

test("parseOrchestrator: valid orchestrator.yml fields", () => {
  const yaml = `
delegate: assist
writes: [".workflow/**", "docs/**"]
zones: [sdlc]
lock: human
handoff: full
`;
  const result = parseOrchestrator(yaml);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.config.delegate, "assist");
  assert.deepEqual(result.config.writes, [".workflow/**", "docs/**"]);
  assert.deepEqual(result.config.zones, ["sdlc"]);
  assert.equal(result.config.lock, "human");
  assert.equal(result.config.handoff, "full");
});

test("loadOrchestratorConfig: missing file → missing:true + defaults", () => {
  const dir = makeTmp();
  try {
    const path = nodePath.join(dir, ORCHESTRATOR_REL_PATH);
    const loaded = loadOrchestratorConfig(path);
    assert.equal(loaded.ok, true);
    if (!loaded.ok) return;
    assert.equal(loaded.missing, true);
    assert.deepEqual(loaded.config, defaultOrchestratorConfig());
    assert.deepEqual(loaded.config.zones, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("resolveHookBindings: missing orchestrator file → empty bindings", () => {
  const dir = makeTmp();
  try {
    const { bindings, warnings } = resolveHookBindings(dir);
    assert.deepEqual(bindings, EMPTY_HOOK_BINDINGS);
    assert.deepEqual(warnings, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("resolveHookBindings: present file with zones:[] → empty bindings", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones: []\n");
    const { bindings } = resolveHookBindings(dir);
    assert.deepEqual(bindings, EMPTY_HOOK_BINDINGS);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("loadZonePacks: unknown zone id → clear error", () => {
  const result = loadZonePacks(["nope"]);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /zone pack not registered/);
  assert.match(result.error, /nope/);
});

test("loadZonePacks: sdlc registered", () => {
  const result = loadZonePacks(["sdlc"]);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.packs[0]!.id, "sdlc");
});

test("resolveHookBindings: listed unknown zone → all-false + warning", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - nope\n");
    const { bindings, warnings } = resolveHookBindings(dir);
    assert.deepEqual(bindings, EMPTY_HOOK_BINDINGS);
    assert.ok(warnings.some((w) => w.includes("nope")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("resolveHookBindings: zones [sdlc] → railReach only (SWP/freeze off)", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    const { bindings, warnings } = resolveHookBindings(dir);
    assert.deepEqual(bindings, {
      sessionWriteProtected: false,
      leadFreeze: false,
      railReach: true,
    });
    assert.deepEqual(warnings, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("parseOrchestrator: malformed yaml syntax → ok:false", () => {
  const result = parseOrchestrator("delegate: strict\n  bad indent");
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /invalid YAML/i);
});

test("parseOrchestrator: invalid delegate enum → ok:false", () => {
  const result = parseOrchestrator("delegate: yolo\n");
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /delegate/);
});

test("orchestratorMaySelfWrite: strict only matches writes globs", () => {
  const config = { ...defaultOrchestratorConfig(), delegate: "strict" as const };
  assert.equal(orchestratorMaySelfWrite(config, ".workflow/tasks/x.md"), true);
  assert.equal(orchestratorMaySelfWrite(config, "core/src/foo.ts"), false);
});

test("orchestratorMaySelfWrite: assist allows outside writes", () => {
  const config = { ...defaultOrchestratorConfig(), delegate: "assist" as const };
  assert.equal(orchestratorMaySelfWrite(config, "core/src/foo.ts"), true);
});