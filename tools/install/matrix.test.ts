import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { expandFlow, softSkip, FlowError, LIVE_FLAVORS } from "./matrix.ts";

describe("expandFlow", () => {
  it("expands all to live flavors", () => {
    assert.deepEqual(expandFlow("all"), [...LIVE_FLAVORS]);
  });

  it("rejects retired omp|dsh|claude|codex|both", () => {
    for (const bad of ["omp", "dsh", "claude", "codex", "both"]) {
      assert.throws(() => expandFlow(bad), (e: unknown) => e instanceof FlowError && e.exitCode === 2);
    }
  });
});

describe("softSkip", () => {
  it("allows cursor-only", () => {
    const r = softSkip(["cursor"], new Set(["cursor"]));
    assert.equal(r.abort, false);
    assert.deepEqual(r.installable, ["cursor"]);
  });

  it("all with only cursor present: install cursor, skip opencode, no abort", () => {
    const r = softSkip(["opencode", "cursor"], new Set(["cursor"]));
    assert.equal(r.abort, false);
    assert.deepEqual(r.installable, ["cursor"]);
    assert.deepEqual(r.skipped, ["opencode"]);
  });

  it("all with neither CLI: still installs cursor (stamp), skips opencode", () => {
    const r = softSkip(["opencode", "cursor"], new Set());
    assert.equal(r.abort, false);
    assert.deepEqual(r.installable, ["cursor"]);
    assert.deepEqual(r.skipped, ["opencode"]);
  });

  it("soft-skips absent cursor CLI but keeps present opencode; cursor still stamps", () => {
    const r = softSkip(["opencode", "cursor"], new Set(["opencode"]));
    assert.equal(r.abort, false);
    assert.deepEqual(r.installable, ["opencode", "cursor"]);
    assert.deepEqual(r.skipped, []);
  });

  it("aborts only when nothing installable (opencode-only, CLI absent)", () => {
    const r = softSkip(["opencode"], new Set());
    assert.equal(r.abort, true);
    assert.deepEqual(r.installable, []);
    assert.deepEqual(r.skipped, ["opencode"]);
  });
});
