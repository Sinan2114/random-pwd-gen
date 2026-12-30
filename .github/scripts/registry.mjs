import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";

const { name, version } = JSON.parse(readFileSync("package.json"));
assert.equal(name, "random-pwd-gen");
const mode = process.argv[2];
const registry = "https://registry.npmjs.org";
const file = name + "-" + version + ".tgz";
const expected = ["before", "verify"].includes(mode)
  ? "sha512-" + createHash("sha512").update(readFileSync(file)).digest("base64")
  : null;
function newer(a, b) {
  const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  assert(semver.test(a) && semver.test(b), "Expected stable versions");
  const x = a.split(".").map(BigInt),
    y = b.split(".").map(BigInt);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
async function metadata() {
  const response = await fetch(
    registry + "/" + name + "?release=" + Date.now(),
    { signal: AbortSignal.timeout(12000) },
  );
  if (!response.ok) throw Error("Registry HTTP " + response.status);
  return response.json();
}
// Different npm releases can compress identical files differently.
// Only unpack the locally built tarball. npm verifies the registry integrity.
function comparePublished(existing) {
  if (existing.dist.integrity === expected) return;
  const cwd = mkdtempSync(join(tmpdir(), "compare-package-"));
  try {
    execFileSync("tar", ["-xzf", join(process.cwd(), file)], { cwd });
    execFileSync(
      "npm",
      [
        "install",
        "--registry=" + registry,
        "--ignore-scripts",
        "--no-fund",
        "--no-audit",
        name + "@" + version,
      ],
      { cwd, timeout: 60000 },
    );
    const lock = JSON.parse(readFileSync(join(cwd, "package-lock.json")));
    assert.equal(
      lock.packages["node_modules/" + name].integrity,
      existing.dist.integrity,
      "Conflicting npm archive integrity",
    );
    const result = spawnSync(
      "diff",
      ["-qr", "package", "node_modules/" + name],
      { cwd, encoding: "utf8" },
    );
    assert.equal(result.status, 0, "Conflicting npm archive: " + result.stdout);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
function check(data) {
  const latest = data["dist-tags"].latest;
  assert(!newer(latest, version), "Refusing to replace a newer version");
  const existing = data.versions[version];
  if (existing && expected) comparePublished(existing);
  return { latest, existing };
}
function smoke() {
  const cwd = mkdtempSync(join(tmpdir(), "public-check-"));
  const run = (bin, args) =>
    execFileSync(bin, args, { cwd, encoding: "utf8", timeout: 45000 });
  try {
    run("npm", [
      "install",
      "--registry=" + registry,
      "--cache=" + join(cwd, "cache"),
      "--ignore-scripts",
      "--no-fund",
      "--no-audit",
      name,
    ]);
    const folder = join(cwd, "node_modules", name);
    assert.equal(
      JSON.parse(readFileSync(join(folder, "package.json"))).version,
      version,
    );
    assert(
      readFileSync(join(folder, "README.md")).equals(readFileSync("README.md")),
      "README mismatch",
    );
    for (const entry of [name, name + "/core"]) {
      for (const [type, statement] of [
        ["module", "import {generatePassword} from '" + entry + "'"],
        ["commonjs", "const {generatePassword}=require('" + entry + "')"],
      ]) {
        run(process.execPath, [
          "--input-type=" + type,
          "-e",
          statement +
            ";if(generatePassword({length:24}).length!==24)throw Error()",
        ]);
      }
    }
    assert(
      /^\d{6}\n$/.test(run(join(cwd, "node_modules/.bin", name), ["pin"])),
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
if (mode === "verify") {
  const end = Date.now() + 600000;
  for (;;) {
    try {
      const { latest, existing } = check(await metadata());
      if (!existing || latest !== version) throw Error("Waiting for latest");
      smoke();
      console.log(
        "Verified public package, README, both imports and CLI",
        version,
      );
      break;
    } catch (error) {
      if (
        Date.now() >= end ||
        /Conflicting npm archive|Refusing to replace/.test(error.message)
      )
        throw error;
      console.log("Waiting for npm propagation", version);
      await sleep(15000);
    }
  }
} else {
  const { latest, existing } = check(await metadata());
  if (mode === "before")
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      "exists=" + Boolean(existing) + "\n",
    );
  else if (mode === "latest") assert.equal(latest, version);
  else assert.equal(mode, "guard");
  console.log({ version, latest, exists: Boolean(existing) });
}
