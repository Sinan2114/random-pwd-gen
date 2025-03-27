import test from "node:test";
import assert from "node:assert/strict";
import {
  generatePassword as gen,
  generatePasswords,
  generatePasswordWithMetadata as info,
  createPolicy,
  validatePassword,
} from "../dist/index.js";
test("defaults, presets and errors", () => {
  assert.equal(gen().length, 20);
  assert.equal(generatePasswords(3).length, 3);
  assert.match(gen({ preset: "url-safe" }), /^[\w-]+$/);
  assert.match(gen({ preset: "alphanumeric" }), /^[a-zA-Z0-9]+$/);
  assert.doesNotMatch(gen({ preset: "readable" }), /[ilLI10Oo|]/);
  for (const o of [
    { preset: "bad" },
    { length: 2, minNumbers: 3 },
    { symbols: false, minSymbols: 1 },
    { minLength: 7, length: 4 },
    { symbols: "a" },
  ])
    assert.throws(() => gen(o));
  assert.equal(info({ minNumbers: 1 }).entropyBits, null);
  assert.equal(
    info({ length: 10, preset: "alphanumeric" }).entropyBits,
    10 * Math.log2(62),
  );
});
test("same rules for validation and generation", () => {
  const policy = createPolicy({
    minLength: 24,
    minNumbers: 3,
    rules: { symbols: { min: 2, allowed: "!@" } },
    exclude: ["0", "@"],
    maxConsecutiveRepeats: 2,
  });
  assert.deepEqual(validatePassword("aaa", policy).errors, [
    "MIN_LENGTH",
    "MIN_NUMBERS",
    "MIN_SYMBOLS",
    "REPEATS",
  ]);
  for (const p of generatePasswords(50, policy))
    assert.ok(validatePassword(p, policy).valid);
});
