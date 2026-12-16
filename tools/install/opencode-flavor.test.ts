import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  OPENCODE_STATIC_PORT_AGENTS,
  mergeOpencodePermissions,
} from "./flavors/opencode.ts";

describe("opencode flavor install helpers", () => {
  it("static port agent set includes primary aiwf.md", () => {
    assert.ok(OPENCODE_STATIC_PORT_AGENTS.includes("aiwf.md"));
    assert.ok(OPENCODE_STATIC_PORT_AGENTS.includes("aiwf-oneshot.md"));
    assert.ok(OPENCODE_STATIC_PORT_AGENTS.includes("aiwf-reason.md"));
  });

  it("mergeOpencodePermissions replaces canon-owned shell (drops stale dest shell rules)", () => {
    const canon = [
      { action: "edit", resource: "*", effect: "allow" },
      { action: "shell", resource: "*", effect: "ask" },
      { action: "shell", resource: "git commit*", effect: "deny" },
    ];
    const dest = [
      { action: "edit", resource: "*", effect: "deny" },
      { action: "shell", resource: "*", effect: "ask" },
      { action: "shell", resource: "git commit*", effect: "deny" },
      { action: "shell", resource: "git add*", effect: "deny" },
      { action: "shell", resource: "checkout*", effect: "deny" },
      { action: "shell", resource: "stash*", effect: "deny" },
      { action: "custom_tool", resource: "*", effect: "allow" },
    ];
    const merged = mergeOpencodePermissions(canon, dest);
    assert.deepEqual(
      merged.filter((r) => r.action === "shell"),
      canon.filter((r) => r.action === "shell"),
    );
    assert.equal(
      merged.some((r) => r.action === "shell" && r.resource === "git add*"),
      false,
    );
    assert.deepEqual(
      merged.find((r) => r.action === "edit"),
      { action: "edit", resource: "*", effect: "allow" },
    );
    assert.deepEqual(
      merged.find((r) => r.action === "custom_tool"),
      { action: "custom_tool", resource: "*", effect: "allow" },
    );
  });
});
