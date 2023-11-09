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
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
