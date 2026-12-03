/**
 * ports/omp emptied 2026-12-02 — live installer is opencode+cursor only.
 * Former design/roadmap/execute/scaffold-session-omp tests targeted deleted sources.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import nodePath from "node:path";

const REPO_ROOT = nodePath.join(import.meta.dirname, "..", "..");
const OMP = nodePath.join(REPO_ROOT, "ports", "omp");

test("ports/omp is RETIRED stub (no tools/config/AGENTS)", () => {
  assert.ok(existsSync(OMP), "ports/omp dir exists as stub");
  const readme = readFileSync(nodePath.join(OMP, "README.md"), "utf-8");
  assert.match(readme, /RETIRED/i);
  const names = readdirSync(OMP);
  assert.deepEqual(names, ["README.md"], `omp stub must be README-only, got ${names.join(",")}`);
  assert.equal(existsSync(nodePath.join(OMP, "tools")), false);
  assert.equal(existsSync(nodePath.join(OMP, "config.yml")), false);
  assert.equal(existsSync(nodePath.join(OMP, "AGENTS.md")), false);
});
