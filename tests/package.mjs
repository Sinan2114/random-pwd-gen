import { execFileSync as run } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const cwd = mkdtempSync(join(tmpdir(), "pwd-test-"));
try {
  const file = run("npm", ["pack", "--silent", "--pack-destination", cwd], {
    encoding: "utf8",
  })
    .trim()
    .split("\n")
    .at(-1);
  run(
    "npm",
    [
      "install",
      "--offline",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      "./" + file,
    ],
    { cwd },
  );
  for (const code of [
    "import G from 'random-pwd-gen'",
    "const G=require('random-pwd-gen').default",
  ])
    run(
      process.execPath,
      ["-e", code + "; if(new G().generate().length!==12)throw Error()"],
      { cwd },
    );
  const pins = run(
    join(cwd, "node_modules/.bin/random-pwd-gen"),
    ["pin", "--count", "2"],
    { cwd, encoding: "utf8" },
  );
  if (!/^[0-9]{6}\n[0-9]{6}\n$/.test(pins)) throw Error("CLI failed");
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
