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
  const all = pools.join("");
  if (repeat >= length) {
    const chars = pools.flatMap((p, i) =>
      Array.from({ length: min[i] }, () => p[pick(p.length)]),
    );
    while (chars.length < length) chars.push(all[pick(all.length)]);
    if (min.some(Boolean)) {
      for (let i = length - 1; i > 0; i--) {
        const j = pick(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
    }
    return chars.join("");
  }
  // Reserve enough slots to separate each mandatory single-character group.
  // Multi-character groups can always alternate their own characters.
  const need = [...min];
  let required = need.reduce((a, b) => a + b),
    last = "",
    run = 0,
    result = "";
  for (let slots = length; slots > 0; slots--) {
    const allowed = pools
      .map((pool, i) => {
        if (!pool || (!need[i] && required === slots)) return "";
        const available = run === repeat ? pool.replace(last, "") : pool;
        if (!available) return "";
        for (let j = 0; j < need.length; j++) {
          if (!need[j] || pools[j].length !== 1) continue;
          const remaining = need[j] - Number(i === j);
          const prefix = i === j ? (pool === last ? run + 1 : 1) : 0;
          if (remaining > repeat * (slots - remaining) - prefix) return "";
        }
        return available;
      })
      .join("");
    if (!allowed) throw new RangeError("Impossible repeat policy");
    const c = allowed[pick(allowed.length)];
    const group = pools.findIndex((p) => p.includes(c));
    if (need[group]) {
      need[group]--;
      required--;
    }
    run = c === last ? run + 1 : 1;
    last = c;
    result += c;
  }
  return result;
}
function options(
  value: unknown,
  keys: readonly string[],
  booleans: readonly string[] = [],
) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
    throw new TypeError("Expected an options object");
  for (const [key, v] of Object.entries(value)) {
    if (
      !keys.includes(key) ||
      v === null ||
      (v !== undefined && booleans.includes(key) && typeof v !== "boolean")
    )
      throw new TypeError("Invalid option: " + key);
  }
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
    const bool = [
      "useLowercase",
      "useUppercase",
      "useNumbers",
      "excludeSimilarChars",
      "requireOneCharFromEachPool",
    ];
    options(o, [...bool, "length", "excludeChars", "useSymbols"], bool);
    if (o.excludeChars !== undefined && typeof o.excludeChars !== "string")
      throw new TypeError("Invalid exclusions");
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
const keys = ["lowercase", "uppercase", "numbers", "symbols"] as const;
type Category = (typeof keys)[number];
export type PasswordPolicy = {
  preset?: "strong" | "readable" | "alphanumeric" | "url-safe";
  length?: number;
  minLength?: number;
  minNumbers?: number;
  minSymbols?: number;
  lowercase?: boolean;
  uppercase?: boolean;
  numbers?: boolean;
  symbols?: boolean | string;
  exclude?: string | string[];
  excludeSimilar?: boolean;
  rules?: Partial<Record<Category, { min?: number }>> & {
    symbols?: { min?: number; allowed?: string };
  };
  maxConsecutiveRepeats?: number;
};
function compile(o: PasswordPolicy, validating = false) {
  options(
    o,
    [
      ...keys,
      "preset",
      "length",
      "minLength",
      "minNumbers",
      "minSymbols",
      "exclude",
      "excludeSimilar",
      "rules",
      "maxConsecutiveRepeats",
    ],
    ["lowercase", "uppercase", "numbers", "excludeSimilar"],
  );
  if (
    o.exclude !== undefined &&
    typeof o.exclude !== "string" &&
    !(Array.isArray(o.exclude) && o.exclude.every((c) => typeof c === "string"))
  )
    throw new TypeError("Invalid exclusions");
  if (o.symbols !== undefined) symbols(o.symbols);
  if (o.rules !== undefined) {
    options(o.rules, keys);
    for (const k of keys)
      if (o.rules[k] !== undefined)
        options(o.rules[k], k === "symbols" ? ["allowed", "min"] : ["min"]);
    const allowed = o.rules.symbols?.allowed;
    if (allowed !== undefined) {
      if (
        typeof allowed !== "string" ||
        o.symbols === false ||
        (typeof o.symbols === "string" && allowed !== o.symbols)
      )
        throw new TypeError("Conflicting symbol settings");
      symbols(allowed);
    }
  }
  const preset = o.preset ?? "strong";
  if (!["strong", "readable", "alphanumeric", "url-safe"].includes(preset))
    throw new Error("Unknown preset");
  const minLength = integer(o.minLength ?? 1);
  const length = integer(o.length ?? Math.max(20, minLength));
  const repeat = integer(o.maxConsecutiveRepeats ?? 4096);
  const exclude =
    (Array.isArray(o.exclude) ? o.exclude.join("") : (o.exclude ?? "")) +
    ((o.excludeSimilar ?? preset === "readable") ? similar : "");
  const pools = keys.map((k, i) => {
    const v = o[k];
    if (k !== "symbols" && v !== undefined && typeof v !== "boolean")
      throw new Error("Expected boolean for " + k);
    const p =
      k === "symbols"
        ? symbols(
            v === false
              ? false
              : (o.rules?.symbols?.allowed ??
                  v ??
                  (preset === "url-safe" ? "-_" : preset !== "alphanumeric")),
          )
        : v === false
          ? ""
          : alphabets[i];
    return clean(p, exclude);
  });
  const min = keys.map((k, i) =>
    integer(
      o.rules?.[k]?.min ??
        (i === 2 ? o.minNumbers : i === 3 ? o.minSymbols : 0) ??
        0,
      4096,
      0,
    ),
  );
  const total = min.reduce((a, b) => a + b);
  const all = pools.join("");
  if (
    !all ||
    min.some((n, i) => n && !pools[i]) ||
    (o.length !== undefined && length < minLength)
  )
    throw new RangeError("Impossible policy");
  const requiredSize = Math.max(
    total,
    ...pools.map((p, i) =>
      p.length === 1 ? min[i] + Math.max(0, Math.ceil(min[i] / repeat) - 1) : 0,
    ),
  );
  const size = o.length ?? Math.max(length, requiredSize);
  if (
    size > 4096 ||
    size < requiredSize ||
    size < minLength ||
    (all.length === 1 &&
      (validating ? (o.length ?? Math.max(minLength, total)) : size) > repeat)
  )
    throw new RangeError("Impossible length or repeat limit");
  return { size, pools, min, repeat, all, minLength };
}
export function createPolicy(o: PasswordPolicy = {}): PasswordPolicy {
  compile(o);
  return structuredClone(o);
}
export function validatePassword(value: string, o: PasswordPolicy = {}) {
  const { pools, min, repeat, all, minLength } = compile(o, true);
  if (typeof value !== "string") throw new TypeError("Expected a string");
  const errors: string[] = [];
  if (value.length > 4096) return { valid: false, errors: ["MAX_LENGTH"] };
  if (value.length < minLength) errors.push("MIN_LENGTH");
  if (o.length !== undefined && value.length !== o.length)
    errors.push("LENGTH");
  if ([...value].some((c) => !all.includes(c)))
    errors.push("INVALID_CHARACTER");
  keys.forEach((k, i) => {
    if ([...value].filter((c) => pools[i].includes(c)).length < min[i])
      errors.push("MIN_" + k.toUpperCase());
  });
  let run = 1;
  for (let i = 1; i < value.length; i++) {
    run = value[i] === value[i - 1] ? run + 1 : 1;
    if (run > repeat) {
      errors.push("REPEATS");
      break;
    }
  }
  return { valid: !errors.length, errors };
}
export function generatePasswordWithMetadata(o: PasswordPolicy = {}) {
  const { size, pools, min, repeat, all } = compile(o);
  return {
    password: draw(size, pools, min, repeat),
    length: size,
    entropyBits:
      min.some(Boolean) || repeat < size ? null : size * Math.log2(all.length),
  };
}
export function generatePassword(o: PasswordPolicy = {}) {
  return generatePasswordWithMetadata(o).password;
}
export function generatePasswords(count: number, o: PasswordPolicy = {}) {
  integer(count, 1000);
  const { size, pools, min, repeat } = compile(o);
  return Array.from({ length: count }, () => draw(size, pools, min, repeat));
}
import { lists } from "./words.js";
export function generatePassphrase(
  o: {
    language?: "en" | "fr";
    words?: number;
    separator?: string;
    capitalize?: boolean;
  } = {},
) {
  options(o, ["language", "words", "separator", "capitalize"], ["capitalize"]);
  const { language = "en", words = 8, separator = "-", capitalize = false } = o;
  if (
    !["en", "fr"].includes(language) ||
    typeof separator !== "string" ||
    separator.length > 32
  )
    throw new RangeError("Invalid phrase options");
  const list = lists[language],
    pick = sampler();
  return Array.from({ length: integer(words, 128, 2) }, () => {
    const word = list[pick(list.length)];
    return capitalize ? word[0].toUpperCase() + word.slice(1) : word;
  }).join(separator);
}
export function generatePin(o: { length?: number } = {}) {
  options(o, ["length"]);
  return draw(integer(o.length ?? 6, 128), [alphabets[2]], [0]);
}
