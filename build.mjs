import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { copyFileSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
execFileSync("tsc", [], { stdio: "inherit" });
for (const entry of ["index", "core"])
  for (const format of ["esm", "cjs"]) {
    await build({
      entryPoints: ["src/" + entry + ".ts"],
      bundle: true,
      format,
      outfile: "dist/" + entry + (format === "esm" ? ".js" : ".cjs"),
      target: "es2022",
    });
  }
copyFileSync("dist/index.d.ts", "dist/index.d.cts");
writeFileSync(
  "dist/core.d.cts",
  readFileSync("dist/core.d.ts", "utf8").replace("./index.js", "./index.cjs"),
);
await build({
  entryPoints: ["src/cli.ts"],
  platform: "node",
  format: "esm",
  outfile: "dist/cli.js",
});
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const site = await build({
  entryPoints: ["site/app.js"],
  bundle: true,
  write: false,
  minify: true,
});
mkdirSync("build", { recursive: true });
writeFileSync(
  "build/index.html",
  readFileSync("site/index.html", "utf8")
    .replaceAll(
      "{{version}}",
      JSON.parse(readFileSync("package.json", "utf8")).version,
    )
    .replace(
      "/*BUNDLE*/",
      () =>
        site.outputFiles[0].text +
        "\n/*" +
        readFileSync("NOTICE.md", "utf8") +
        "*/",
    ),
);
