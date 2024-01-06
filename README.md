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
