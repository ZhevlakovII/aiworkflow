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

  it("all with neither CLI: skip both, abort", () => {
    const r = softSkip(["opencode", "cursor"], new Set());
    assert.equal(r.abort, true);
    assert.deepEqual(r.installable, []);
    assert.deepEqual(r.skipped, ["opencode", "cursor"]);
  });

  it("skips absent cursor when opencode present", () => {
    const r = softSkip(["opencode", "cursor"], new Set(["opencode"]));
    assert.equal(r.abort, false);
    assert.deepEqual(r.installable, ["opencode"]);
    assert.deepEqual(r.skipped, ["cursor"]);
  });

  it("aborts only when nothing installable (opencode-only, CLI absent)", () => {
    const r = softSkip(["opencode"], new Set());
    assert.equal(r.abort, true);
    assert.deepEqual(r.installable, []);
    assert.deepEqual(r.skipped, ["opencode"]);
  });
});
