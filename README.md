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

## CLI and phrases

After installation run npx random-pwd-gen --help. Output goes to stdout, so avoid shared terminals and CI logs.

    npx random-pwd-gen --length 32 --count 3 --no-symbols
    npx random-pwd-gen passphrase --lang fr --words 8
    npx random-pwd-gen pin --length 6

Use generatePin({length:6}) for numeric strings including leading zeros. Rate limits and expiry belong in the application. generatePassphrase({language:'fr',words:8,separator:'-',capitalize:true}) draws independently from 2048 words per language (English default, French optional). See NOTICE.md. These phrases are not wallet recovery phrases.

Development: npm ci, npm run check, npm test, npm run smoke, npm run bench.
