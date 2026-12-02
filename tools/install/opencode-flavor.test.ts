import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  OPENCODE_STATIC_PORT_AGENTS,
  mergeOpencodePermission,
} from "./flavors/opencode.ts";

describe("opencode flavor install helpers", () => {
  it("static port agent set includes primary aiwf.md", () => {
    assert.ok(OPENCODE_STATIC_PORT_AGENTS.includes("aiwf.md"));
    assert.ok(OPENCODE_STATIC_PORT_AGENTS.includes("aiwf-oneshot.md"));
    assert.ok(OPENCODE_STATIC_PORT_AGENTS.includes("aiwf-reason.md"));
  });

  it("mergeOpencodePermission replaces bash (drops obsolete dest keys)", () => {
    const canon = {
      edit: "allow",
      bash: {
        "*": "ask",
        "git commit*": "deny",
      },
    };
    const dest = {
      edit: "deny",
      bash: {
        "*": "ask",
        "git commit*": "deny",
        "git add*": "deny",
        "checkout*": "deny",
        "stash*": "deny",
      },
    };
    const merged = mergeOpencodePermission(canon, dest);
    assert.equal(merged.edit, "allow");
    assert.deepEqual(merged.bash, canon.bash);
    assert.equal("git add*" in (merged.bash as object), false);
  });
});