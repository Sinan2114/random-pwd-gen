import test from "node:test";
import assert from "node:assert/strict";
import Generator from "../dist/index.js";
const gen = (o) => new Generator(o).generate();
test("legacy defaults, single groups and exclusions", () => {
  assert.equal(gen().length, 12);
  for (const [key, re] of Object.entries({
    useNumbers: /^[0-9]+$/,
    useUppercase: /^[A-Z]+$/,
    useLowercase: /^[a-z]+$/,
    useSymbols: /^[^a-zA-Z0-9]+$/,
  }))
    assert.match(gen({ [key]: true }), re);
  assert.throws(() => gen({ useNumbers: false }));
  for (const length of [0, -1, Infinity, NaN, 1.5, 4097])
    assert.throws(() => gen({ length }));
  assert.throws(() => gen({ useNumbers: true, excludeChars: "0123456789" }));
  assert.throws(() => gen({ length: 2, requireOneCharFromEachPool: true }));
  for (let i = 0; i < 100; i++) {
    const p = gen({
      length: 2,
      useNumbers: true,
      useSymbols: "~!",
      excludeChars: "!23456789",
      excludeSimilarChars: false,
      requireOneCharFromEachPool: true,
    });
    assert.match(p, /^(~[01]|[01]~)$/);
    assert.doesNotMatch(
      gen({ excludeSimilarChars: true, requireOneCharFromEachPool: true }),
      /[ilLI|10Oo]/,
    );
  }
});
