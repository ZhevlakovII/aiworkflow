import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { isCursorPresent, isOpencodePresent } from "./prereqs.ts";

describe("isOpencodePresent / isCursorPresent shape", () => {
  it("returns boolean without throw", () => {
    assert.equal(typeof isOpencodePresent(), "boolean");
    assert.equal(typeof isCursorPresent(), "boolean");
  });

  it("detects OpenCode.app when stubbed under HOME/Applications", () => {
    if (process.platform !== "darwin" && process.platform !== "linux") return;
    const prev = process.env.HOME;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aiwf-oc-"));
    try {
      process.env.HOME = tmp;
      if (process.platform === "darwin") {
        fs.mkdirSync(path.join(tmp, "Applications", "OpenCode.app"), { recursive: true });
        assert.equal(isOpencodePresent(), true);
      } else {
        fs.mkdirSync(path.join(tmp, "Applications"), { recursive: true });
        fs.writeFileSync(path.join(tmp, "Applications", "OpenCode.AppImage"), "");
        assert.equal(isOpencodePresent(), true);
      }
    } finally {
      if (prev === undefined) delete process.env.HOME;
      else process.env.HOME = prev;
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
