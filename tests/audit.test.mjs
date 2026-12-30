import test from "node:test";
import assert from "node:assert/strict";
import Legacy, {
  generatePassword as gen,
  validatePassword,
  generatePin,
  generatePassphrase,
  generatePasswords,
  createPolicy,
} from "../dist/index.js";
import { spawnSync } from "node:child_process";
test("malformed options cannot silently disable policy checks", () => {
  for (const bad of [
    { minNumers: 2 },
    { rules: { numbers: 3 } },
    { rules: { symbols: { allowed: false } } },
    { rules: { lowercase: { minimum: 2 } } },
    { symbols: false, rules: { symbols: { allowed: "@" } } },
    { exclude: [123] },
    { length: null },
    { excludeSimilar: "false" },
    [],
    false,
  ]) {
    assert.throws(() => gen(bad));
    assert.throws(() => validatePassword("abc", bad));
  }
  assert.throws(() => new Legacy({ useNumbers: "false" }).generate());
  assert.throws(() => generatePin({ size: 12 }));
  assert.throws(() => generatePassphrase({ capitalize: "false" }));
  assert.throws(() => validatePassword(13));
  assert.deepEqual(validatePassword("a".repeat(4097)).errors, ["MAX_LENGTH"]);
});
test("repeat requirements agree with exhaustive binary enumeration", () => {
  const base = {
    uppercase: false,
    lowercase: false,
    exclude: "123456789",
    symbols: "!",
  };
  for (let length = 1; length <= 8; length++) {
    const values = Array.from({ length: 2 ** length }, (_, i) =>
      i.toString(2).padStart(length, "0").replaceAll("1", "!"),
    );
    for (let limit = 1; limit <= 3; limit++)
      for (let n = 0; n <= length; n++)
        for (let m = 0; m <= length; m++) {
          const policy = {
            ...base,
            length,
            minNumbers: n,
            minSymbols: m,
            maxConsecutiveRepeats: limit,
          };
          const valid = (s) =>
            s.split("0").length > n &&
            s.split("!").length > m &&
            !s.includes("0".repeat(limit + 1)) &&
            !s.includes("!".repeat(limit + 1));
          if (values.some(valid))
            for (const s of generatePasswords(4, policy))
              assert.ok(valid(s) && validatePassword(s, policy).valid);
          else assert.throws(() => createPolicy(policy));
        }
  }
  const o = { ...base, length: 4096, maxConsecutiveRepeats: 1 };
  assert.match(gen(o), /^(?:0!|!0){2048}$/);
  assert.ok(validatePassword(gen(o), o).valid);
  assert.equal(
    gen({ ...base, minNumbers: 20, maxConsecutiveRepeats: 1 }).length,
    39,
  );
});
test("missing Web Crypto stops generation", () => {
  const p = spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      "import {generatePassword} from './dist/index.js';Object.defineProperty(globalThis,'crypto',{value:undefined});generatePassword()",
    ],
    { encoding: "utf8" },
  );
  assert.notEqual(p.status, 0);
  assert.match(p.stderr, /getRandomValues|Web Crypto/);
});
test("CLI rejects ambiguous numeric flags", () => {
  for (const n of ["0x10", "1e2", "3.0", "-4", "NaN"]) {
    const r = spawnSync(process.execPath, ["dist/cli.js", "--length=" + n], {
      encoding: "utf8",
    });
    assert.equal(r.status, 1);
    assert.equal(r.stdout, "");
  }
});
test("both dictionaries support the displayed word count and separator", async () => {
  const { build } = await import("esbuild");
  const out = await build({
    entryPoints: ["src/words.ts"],
    write: false,
    format: "esm",
  });
  const { lists } = await import(
    "data:text/javascript;base64," +
      Buffer.from(out.outputFiles[0].contents).toString("base64")
  );
  for (const list of [lists.fr, lists.en]) {
    assert.equal(new Set(list.map((w) => w.normalize("NFC"))).size, 2048);
    assert.ok(list.every((w) => /^\p{Ll}+$/u.test(w)));
  }
});
