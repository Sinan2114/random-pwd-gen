import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const dir = mkdtempSync(join(tmpdir(), "guard-"));
const version = JSON.parse(readFileSync("package.json")).version;
const integrity =
  "sha512-" +
  createHash("sha512")
    .update(readFileSync("random-pwd-gen-" + version + ".tgz"))
    .digest("base64");
for (const [latest, exists, pass] of [
  ["1.2.0", false, true],
  [version, true, true],
  ["20.0.0", false, false],
  ["1.0.0-beta", false, false],
]) {
  const data = {
    "dist-tags": { latest },
    versions: exists ? { [version]: { dist: { integrity } } } : {},
  };
  const stub = join(dir, "stub.mjs");
  writeFileSync(
    stub,
    "globalThis.fetch=async()=>({ok:true,json:async()=>(" +
      JSON.stringify(data) +
      ")})",
  );
  const result = spawnSync(
    process.execPath,
    ["--import", stub, ".github/scripts/registry.mjs", "before"],
    { env: { ...process.env, GITHUB_OUTPUT: join(dir, "out") } },
  );
  assert.equal(result.status === 0, pass);
}
assert.equal(
  readFileSync(join(dir, "out"), "utf8"),
  "exists=false\nexists=true\n",
);
console.log("new, identical, rollback, invalid: OK");
