import { test } from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import nodePath from "node:path";

import {
  EMPTY_HOOK_BINDINGS,
  resolveHookBindings,
} from "../src/orchestrator/bindings.ts";
import { clearZonePackRegistryForTest } from "../src/orchestrator/loader.ts";
import { ensureSdlcRegistered } from "../src/zones/sdlc/register.ts";
import { parseFlowConfig, resolveFlowProfile } from "../src/zones/sdlc/flow.ts";
import { createSdlcPack } from "../src/zones/sdlc/index.ts";
import { createBindingRegistry } from "../src/orchestrator/bindings.ts";
import { runJudgeCli, type JudgeCliDeps } from "../src/stage/judge-cli.ts";
import { appendEvent, resolveContractKey } from "../src/stage/journal.ts";

const SEED_FLOW = `default: standard
profiles:
  standard:
    stages: [roadmap, execute]
  execute_only:
    stages: [execute]
  full:
    stages: [design, roadmap, execute]
    critic: off
`;

function makeTmp(): string {
  return mkdtempSync(nodePath.join(tmpdir(), "aiwf-zone-sdlc-"));
}

function depsFor(dir: string): JudgeCliDeps {
  return {
    cwd: dir,
    exists: existsSync,
    readFile: (p) => readFileSync(p, "utf-8"),
    now: () => "2026-09-24T12:00:00.000Z",
  };
}

function writeOrchestrator(dir: string, body: string): void {
  const wf = nodePath.join(dir, ".workflow");
  mkdirSync(wf, { recursive: true });
  writeFileSync(nodePath.join(wf, "orchestrator.yml"), body, "utf-8");
}

function writeFlow(dir: string, body: string = SEED_FLOW): void {
  const wf = nodePath.join(dir, ".workflow");
  mkdirSync(wf, { recursive: true });
  writeFileSync(nodePath.join(wf, "flow.yml"), body, "utf-8");
}

function taskBody(stage: string, extra: string[] = []): string {
  return ["---", "id: zt", `stage: ${stage}`, "class: feature", ...extra, "---", "", "# T", ""].join(
    "\n",
  );
}

function writeTaskFile(dir: string, name: string, body: string): string {
  const p = nodePath.join(dir, name);
  writeFileSync(p, body, "utf-8");
  return p;
}

function ck12Of(dir: string, taskPath: string): string {
  const text = readFileSync(taskPath, "utf-8");
  const r = resolveContractKey(text, {
    repoRoot: dir,
    taskPath,
    exists: existsSync,
    readFile: (p) => readFileSync(p, "utf-8"),
  });
  assert.equal(r.ok, true, r.ok ? "" : r.error);
  return r.ok ? r.ck12 : "";
}

function seedDesignLock(dir: string, taskPath: string, ts = "2026-09-24T12:00:00.000Z"): string {
  const ck12 = ck12Of(dir, taskPath);
  appendEvent(dir, ck12, "design", { type: "design-lock", ts });
  return ck12;
}

function seedRoadmapDone(dir: string, ck12: string): void {
  appendEvent(dir, ck12, "roadmap", {
    type: "roadmap-started",
    task: "roadmap.md",
    contract_key: ck12,
    ts: "2026-09-24T12:00:00.000Z",
  });
  appendEvent(dir, ck12, "roadmap", {
    type: "roadmap-done",
    outcome: "ok",
    ts: "2026-09-24T12:00:00.000Z",
  });
}

test("resolveFlowProfile: task profile wins over default", () => {
  const parsed = parseFlowConfig(SEED_FLOW);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const task = taskBody("execute", ["profile: execute_only", "generation: spec-roadmap"]);
  const r = resolveFlowProfile({
    cwd: "/tmp/unused",
    taskText: task,
    loadFlow: () => ({ ok: true, config: parsed.config }),
  });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.name, "execute_only");
  assert.deepEqual(r.stages, ["execute"]);
});

test("resolveFlowProfile: default when no task profile", () => {
  const parsed = parseFlowConfig(SEED_FLOW);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const r = resolveFlowProfile({
    cwd: "/tmp",
    taskText: taskBody("roadmap"),
    loadFlow: () => ({ ok: true, config: parsed.config }),
  });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.name, "standard");
});

test("resolveFlowProfile: class_map", () => {
  const yaml = `${SEED_FLOW}
class_map:
  feature: full
`;
  const parsed = parseFlowConfig(yaml);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const r = resolveFlowProfile({
    cwd: "/tmp",
    taskText: taskBody("design", ["class: feature"]),
    loadFlow: () => ({ ok: true, config: parsed.config }),
  });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.name, "full");
});

test("resolveFlowProfile: missing default blocks", () => {
  const yaml = `profiles:
  execute_only:
    stages: [execute]
`;
  const parsed = parseFlowConfig(yaml);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const r = resolveFlowProfile({
    cwd: "/tmp",
    taskText: taskBody("execute"),
    loadFlow: () => ({ ok: true, config: parsed.config }),
  });
  assert.equal(r.ok, false);
  if (r.ok) return;
  assert.match(r.error, /no profile/);
});

test("resolveFlowProfile: unknown profile blocks", () => {
  const parsed = parseFlowConfig(SEED_FLOW);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const r = resolveFlowProfile({
    cwd: "/tmp",
    taskText: taskBody("execute", ["profile: nonsense"]),
    loadFlow: () => ({ ok: true, config: parsed.config }),
  });
  assert.equal(r.ok, false);
  if (r.ok) return;
  assert.match(r.error, /unknown profile/);
});

test("sdlc registerBindings: railReach only (SWP/freeze off)", () => {
  const registry = createBindingRegistry();
  const pack = createSdlcPack();
  pack.registerBindings?.({ cwd: process.cwd(), registry });
  assert.deepEqual(registry.merge(), {
    sessionWriteProtected: false,
    leadFreeze: false,
    railReach: true,
  });
});

test("resolveHookBindings zones:[] → empty bindings", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones: []\n");
    const { bindings } = resolveHookBindings(dir);
    assert.deepEqual(bindings, EMPTY_HOOK_BINDINGS);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("ensureSdlcRegistered after clearZonePackRegistryForTest", () => {
  clearZonePackRegistryForTest();
  ensureSdlcRegistered();
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    const { bindings } = resolveHookBindings(dir);
    assert.deepEqual(bindings, {
      sessionWriteProtected: false,
      leadFreeze: false,
      railReach: true,
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("judge execute_only: execute-begin ok without design-lock/roadmap", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    writeFlow(dir);
    writeTaskFile(
      dir,
      "exec.md",
      taskBody("execute", ["profile: execute_only", "generation: spec-roadmap"]),
    );
    const deps = depsFor(dir);
    const begin = runJudgeCli(["execute-begin", "--task", "exec.md"], deps);
    assert.equal(begin.exitCode, 0, begin.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("judge execute_only: design/roadmap begin MISROUTE", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    writeFlow(dir);
    const extra = ["profile: execute_only", "generation: spec-roadmap"];
    writeTaskFile(dir, "task.md", taskBody("design", extra));
    writeTaskFile(dir, "roadmap.md", taskBody("roadmap", extra));
    const deps = depsFor(dir);
    const d = runJudgeCli(["design-begin", "--task", "task.md"], deps);
    assert.equal(d.exitCode, 1);
    assert.match(d.stderr, /MISROUTE.*design/);
    const r = runJudgeCli(["roadmap-begin", "--task", "roadmap.md"], deps);
    assert.equal(r.exitCode, 1);
    assert.match(r.stderr, /MISROUTE.*roadmap/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("judge standard: roadmap-begin without design-lock ok", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    writeFlow(dir);
    writeTaskFile(
      dir,
      "roadmap.md",
      taskBody("roadmap", ["profile: standard", "generation: spec-roadmap"]),
    );
    const begin = runJudgeCli(["roadmap-begin", "--task", "roadmap.md"], depsFor(dir));
    assert.equal(begin.exitCode, 0, begin.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("judge standard: execute-begin needs roadmap-done", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    writeFlow(dir);
    writeTaskFile(
      dir,
      "exec.md",
      taskBody("execute", ["profile: standard", "generation: spec-roadmap"]),
    );
    const begin = runJudgeCli(["execute-begin", "--task", "exec.md"], depsFor(dir));
    assert.equal(begin.exitCode, 1);
    assert.match(begin.stderr, /roadmap-done/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("judge standard: design-begin MISROUTE", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    writeFlow(dir);
    writeTaskFile(dir, "task.md", taskBody("design", ["profile: standard", "generation: spec-roadmap"]));
    const d = runJudgeCli(["design-begin", "--task", "task.md"], depsFor(dir));
    assert.equal(d.exitCode, 1);
    assert.match(d.stderr, /MISROUTE.*design/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("judge full: roadmap needs design-lock; execute needs both", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones:\n  - sdlc\n");
    writeFlow(dir);
    const extra = ["profile: full", "generation: spec-roadmap"];
    const designTask = nodePath.join(dir, "design-task.md");
    writeTaskFile(dir, "design-task.md", taskBody("design", extra));
    writeTaskFile(
      dir,
      "roadmap.md",
      taskBody("roadmap", [...extra, "binds: design-task.md"]),
    );
    writeTaskFile(
      dir,
      "exec.md",
      taskBody("execute", [...extra, "binds: design-task.md"]),
    );
    const deps = depsFor(dir);

    const r0 = runJudgeCli(["roadmap-begin", "--task", "roadmap.md"], deps);
    assert.equal(r0.exitCode, 1);
    assert.match(r0.stderr, /design-lock/);

    const ck12 = seedDesignLock(dir, designTask);

    const r1 = runJudgeCli(["roadmap-begin", "--task", "roadmap.md"], deps);
    assert.equal(r1.exitCode, 0, r1.stderr);

    const e0 = runJudgeCli(["execute-begin", "--task", "exec.md"], deps);
    assert.equal(e0.exitCode, 1);
    assert.match(e0.stderr, /roadmap-done/);

    seedRoadmapDone(dir, ck12);
    const e1 = runJudgeCli(["execute-begin", "--task", "exec.md"], deps);
    assert.equal(e1.exitCode, 0, e1.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("judge zones:[] orchestrator present blocks execute-begin", () => {
  const dir = makeTmp();
  try {
    writeOrchestrator(dir, "zones: []\n");
    writeFlow(dir);
    writeTaskFile(dir, "exec.md", taskBody("execute", ["generation: spec-roadmap"]));
    const begin = runJudgeCli(["execute-begin", "--task", "exec.md"], depsFor(dir));
    assert.equal(begin.exitCode, 1);
    assert.match(begin.stderr, /sdlc zone not loaded/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});