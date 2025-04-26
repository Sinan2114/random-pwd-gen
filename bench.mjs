import {
  generatePassword,
  generatePin,
  generatePassphrase,
} from "./dist/index.js";
for (const fn of [generatePassword, generatePin, generatePassphrase]) {
  const start = performance.now();
  for (let i = 0; i < 10000; i++) fn();
  console.log(
    fn.name,
    Math.round(10000000 / (performance.now() - start)),
    "ops/s",
  );
}
