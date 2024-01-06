export interface PasswordGeneratorOptions {
  length?: number;
  useNumbers?: boolean;
  useSymbols?: boolean | string;
  useUppercase?: boolean;
  useLowercase?: boolean;
  excludeChars?: string;
  excludeSimilarChars?: boolean;
  requireOneCharFromEachPool?: boolean;
}
const alphabets = [
  "abcdefghijklmnopqrstuvwxyz",
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "0123456789",
  "!@#$%^&*()_+-=[]{}|;:,.<>?",
];
const similar = "ilLI|\x6010Oo";
function integer(value: number, max = 4096, min = 1) {
  if (!Number.isSafeInteger(value) || value < min || value > max)
    throw new RangeError("Expected integer between " + min + " and " + max);
  return value;
}
function sampler() {
  const buffer = new Uint32Array(64);
  let i = buffer.length;
  return (n: number) => {
    const limit = 2 ** 32 - (2 ** 32 % n);
    let x: number;
    do {
      if (i === buffer.length) {
        globalThis.crypto.getRandomValues(buffer);
        i = 0;
      }
      x = buffer[i++];
    } while (x >= limit);
    return x % n;
  };
}
function draw(length: number, pools: string[], min: number[], repeat = 4096) {
  integer(length);
  if (!pools.join(""))
    throw new Error("At least one character pool must be enabled");
  if (
    min.some((v, i) => v && !pools[i]) ||
    min.reduce((a, b) => a + b) > length
  )
    throw new RangeError("Impossible category requirements");
  const pick = sampler();
  for (let attempt = 0; attempt < 128; attempt++) {
    const chars = pools.flatMap((p, i) =>
      Array.from({ length: min[i] }, () => p[pick(p.length)]),
    );
    const all = pools.join("");
    while (chars.length < length) chars.push(all[pick(all.length)]);
    for (let i = length - 1; i > 0; i--) {
      const j = pick(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    let run = 1;
    if (
      chars.every((c, i) => (run = c === chars[i - 1] ? run + 1 : 1) <= repeat)
    )
      return chars.join("");
  }
  throw new RangeError("Unable to satisfy repeat limit within retry budget");
}
function clean(p: string, exclude: string) {
  return [...new Set(p)].filter((c) => !exclude.includes(c)).join("");
}
function symbols(s: boolean | string) {
  if (typeof s === "boolean") return s ? alphabets[3] : "";
  if (typeof s !== "string" || !/^[!-/:-@[-`{-~]+$/.test(s))
    throw new Error("Expected ASCII punctuation");
  return s;
}
export default class PasswordGenerator {
  constructor(private readonly options: PasswordGeneratorOptions = {}) {}
  generate() {
    const o = this.options;
    const flags = [o.useLowercase, o.useUppercase, o.useNumbers, o.useSymbols];
    const defaults = flags.every((x) => x === undefined);
    const exclude =
      (o.excludeChars ?? "") + (o.excludeSimilarChars ? similar : "");
    const raw = flags.map((v, i) =>
      i === 3 ? symbols(v ?? defaults) : (v ?? defaults) ? alphabets[i] : "",
    );
    return draw(
      o.length ?? 12,
      raw.map((p) => clean(p, exclude)),
      raw.map((p) => Number(!!p && !!o.requireOneCharFromEachPool)),
    );
  }
}
