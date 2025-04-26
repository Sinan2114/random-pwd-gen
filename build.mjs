import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { copyFileSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
execFileSync("tsc", [], { stdio: "inherit" });
for (const format of ["esm", "cjs"]) {
  await build({
    entryPoints: ["src/index.ts"],
    bundle: true,
    format,
    outfile: format === "esm" ? "dist/index.js" : "dist/index.cjs",
    target: "es2022",
  });
}
copyFileSync("dist/index.d.ts", "dist/index.d.cts");
await build({
  entryPoints: ["src/cli.ts"],
  platform: "node",
  format: "esm",
  outfile: "dist/cli.js",
});
