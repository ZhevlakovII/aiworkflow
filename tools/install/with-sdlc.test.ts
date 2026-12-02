import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { flavorGetsWithSdlc, parseWithSdlc } from "./setup.ts";
import { leadRuleCheckStatus, sdlcSeedAction } from "./flavors/cursor.ts";

describe("parseWithSdlc", () => {
  it("detects --with-sdlc and -WithSdlc", () => {
    assert.equal(parseWithSdlc(["install", "opencode", "--with-sdlc"]), true);
    assert.equal(parseWithSdlc(["install", "cursor", "--with-sdlc"]), true);
    assert.equal(parseWithSdlc(["-WithSdlc"]), true);
    assert.equal(parseWithSdlc(["install", "opencode"]), false);
    assert.equal(parseWithSdlc(["install", "cursor"]), false);
  });
});

describe("with-sdlc flavor wiring", () => {
  it("passes the flag to opencode and cursor only", () => {
    assert.equal(flavorGetsWithSdlc("opencode"), true);
    assert.equal(flavorGetsWithSdlc("cursor"), true);
  });

  it("seeds sdlc on project cursor install, skips global and unflagged project", () => {
    assert.equal(sdlcSeedAction(true, true), "seed");
    assert.equal(sdlcSeedAction(true, false), "skip-global");
    assert.equal(sdlcSeedAction(false, true), "skip-no-flag");
    assert.equal(sdlcSeedAction(undefined, false), "noop");
  });
});

describe("cursor lead rule sync", () => {
  it("replace-on-sync reports would change when missing or different", () => {
    assert.equal(leadRuleCheckStatus("old protocol", "thin shell"), "would change");
    assert.equal(leadRuleCheckStatus("", "thin shell"), "would change");
    assert.equal(leadRuleCheckStatus("thin shell", "thin shell"), "in sync");
  });
});
