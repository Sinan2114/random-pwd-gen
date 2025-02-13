# random-pwd-gen

Node.js 22+ or modern browsers with Web Crypto. No runtime dependencies.

    npm install random-pwd-gen

```ts
import PasswordGenerator from "random-pwd-gen";
const password = new PasswordGenerator({
  length: 20,
  useNumbers: true,
  useLowercase: true,
  useUppercase: true,
  useSymbols: "!@",
  requireOneCharFromEachPool: true,
}).generate();
```

With no categories specified all four are enabled. Otherwise select each desired category. Default length 12 (1–4096). Use excludeChars or excludeSimilarChars to filter before drawing. Custom symbols must be ASCII punctuation. Invalid configurations throw. Avoid logging secrets.

## Migrating to v2

The default class remains available. Named functions enable all groups by default, with length 20. Unlike legacy useNumbers, numbers:true does not disable other groups. To require a group, set its minimum.

```ts
import {
  generatePassword,
  generatePasswords,
  createPolicy,
  validatePassword,
} from "random-pwd-gen";
const rules = createPolicy({
  minLength: 20,
  minNumbers: 2,
  rules: { symbols: { min: 2, allowed: "!@" } },
  exclude: ["0", "O"],
  maxConsecutiveRepeats: 3,
});
const secret = generatePassword(rules);
const result = validatePassword(secret, rules);
const batch = generatePasswords(5, rules);
```

Presets: strong (default), readable, alphanumeric, url-safe. Override lowercase, uppercase, numbers, symbols, excludeSimilar. Use rules.lowercase.min, rules.uppercase.min, rules.numbers.min or rules.symbols.min for minimums. length is exact, minLength is a floor. Explicit rules override minNumbers and minSymbols. Batch size 1–1000. Repeat constraints may exhaust 128 attempts and throw. Validation returns valid and errors. generatePasswordWithMetadata returns length, password and entropyBits (null for constrained distributions). Mandatory draws are shuffled and do not guarantee uniform sampling across every compliant password.
