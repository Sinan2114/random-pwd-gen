# random-pwd-gen

Node.js 22+ or modern browsers with Web Crypto. No runtime dependencies.

This release is local. Run `npm pack` in the checkout, then install the archive in the consuming project. The older registry version lacks this API.

    npm install /path/to/random-pwd-gen-2.2.1.tgz

For password and PIN use without the word lists, import from `random-pwd-gen/core`. Both entries support ESM and CommonJS. In CommonJS use `const { generatePassword } = require("random-pwd-gen/core")`.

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

Presets: strong (default), readable, alphanumeric, url-safe. Override lowercase, uppercase, numbers, symbols, excludeSimilar. Use rules.lowercase.min, rules.uppercase.min, rules.numbers.min or rules.symbols.min for minimums. length is exact, minLength is a floor. Explicit rules override minNumbers and minSymbols. Batch size 1–1000. Repeat limits reserve room for mandatory characters. Unknown options, conflicting symbol alphabets and infeasible settings throw. Validation returns valid and errors. generatePasswordWithMetadata returns length, password and entropyBits (null for constrained distributions). Constrained results are not guaranteed uniform across all compliant strings. A single allowed character gives zero entropy. A policy match does not measure password strength.

## CLI and phrases

After installation run npx random-pwd-gen --help. Output goes to stdout, so avoid shared terminals and CI logs.

    npx random-pwd-gen --length 32 --count 3 --no-symbols
    npx random-pwd-gen passphrase --lang fr --words 8
    npx random-pwd-gen pin --length 6

Use generatePin({length:6}) for numeric strings including leading zeros. Rate limits and expiry belong in the application. generatePassphrase({language:'fr',words:8,separator:'-',capitalize:true}) draws independently from 2048 words per language (English default, French optional). See NOTICE.md. These phrases are not wallet recovery phrases.

Development: npm ci, npm run check, npm test, npm run smoke, npm run bench.

## Offline playground

Run npm ci and npm run build, then open build/index.html locally. Choose password, phrase or PIN, edit settings and inspect the matching JavaScript. Switch between French and English or light and dark themes. No analytics, storage or external assets. Clipboard access may require a secure context. Clear copied secrets from clipboard history. Run npm run browser with Google Chrome installed for offline desktop and mobile checks.

See [React](examples/React.tsx), [Vue](examples/Vue.vue), [Angular](examples/Angular.ts) and [Node](examples/node.mjs). These snippets display generated values for demonstration. Avoid displaying secrets on shared screens.

## Local releases

The local tags 1.2.0 through 2.2.0 have simulated commit and tag dates. They do not represent publication dates. To use the local release before registry publication, run npm pack in the checkout, then npm install /path/to/random-pwd-gen-2.2.1.tgz in the consuming project. No command in the verification workflow publishes a package.

## API reference

| Export                                | Contract                                                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| generatePassword(policy?)             | Returns a string. Default size 20, raised for minimums and mandatory separators.                             |
| generatePasswords(count, policy?)     | 1–1000 independent draws. Duplicates are possible.                                                           |
| generatePasswordWithMetadata(policy?) | Returns password, length, entropyBits. The estimate uses the effective alphabet after exclusions.            |
| createPolicy(policy?)                 | Checks options and returns an independent copy. Use plain objects.                                           |
| validatePassword(value, policy?)      | Returns valid and errors. The default generation size is not a validation minimum. Set minLength explicitly. |
| generatePassphrase(options?)          | 2–128 words, separator up to 32 UTF-16 units. The site uses a hyphen and 11 bits per word.                   |
| generatePin(options?)                 | 1–128 digits, default 6.                                                                                     |

Lengths must be integers. Validation codes are MIN_LENGTH, MAX_LENGTH (above 4096), LENGTH, INVALID_CHARACTER, MIN_LOWERCASE, MIN_UPPERCASE, MIN_NUMBERS, MIN_SYMBOLS and REPEATS. The supported character sets are ASCII letters, digits and punctuation. Custom punctuation replaces the default set. An enabled group is optional unless its minimum is positive. Presets can be overridden. A PIN or short password can satisfy a policy while remaining easy to guess.

The CLI writes one value per line. Use decimal integers. The browser playground never saves values. Clipboard managers and screenshots can retain a copy.
