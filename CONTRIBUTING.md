# Contributing to random-pwd-gen

A useful first contribution can be a failing test, a clearer example or an accessibility fix. Start with a [good first issue](https://github.com/ibrahim-ih/random-pwd-gen/labels/good%20first%20issue) or a [request for help](https://github.com/ibrahim-ih/random-pwd-gen/labels/help%20wanted). Comment with your approach so other contributors know who is working on it.

Use [Discussions](https://github.com/ibrahim-ih/random-pwd-gen/discussions) for design questions. Please read our [code of conduct](CODE_OF_CONDUCT.md). Report potential vulnerabilities [privately](SECURITY.md). Never paste real passwords, PINs, keys or tokens into a report.

## From fork to first change

Fork the repository. Replace YOUR-USERNAME below with your GitHub login. Use Node.js 22 or 24, npm and Git.

```sh
git clone https://github.com/YOUR-USERNAME/random-pwd-gen.git
cd random-pwd-gen
git remote add upstream https://github.com/ibrahim-ih/random-pwd-gen.git
git fetch upstream
git switch -c feature/cli-help upstream/develop
npm ci
npm test
```

Choose a short branch name that describes your change. Use feature/ for improvements or fix/ for a bug. Build once before running the CLI directly.

```sh
node dist/cli.js --help
npm run check
npm run smoke
```

For a focused test, run `npm run build` then `node --test tests/policy.test.mjs`. For playground work, install Google Chrome, run `npm run browser`, and open `build/index.html`. Check mobile and desktop layouts in English and French. The browser test uses a mock clipboard.

## Where to work

| Area                    | Source                          | Check                                       |
| ----------------------- | ------------------------------- | ------------------------------------------- |
| Public API and policies | src/index.ts and src/core.ts    | tests/policy.test.mjs, tests/audit.test.mjs |
| CLI and dictionaries    | src/cli.ts and src/words.ts     | tests/property.test.mjs and NOTICE.md       |
| Offline playground      | site/index.html and site/app.js | tests/browser.mjs                           |
| npm exports             | package.json and build.mjs      | tests/package.mjs                           |

Keep the runtime dependency-free. Preserve the Web Crypto requirement, both module formats and the lightweight core entry. Check properties such as length or required groups instead of guessing a random output. Include a regression test for behavior changes. Edit source files rather than generated dist/ or build/ files. Format changed files with the installed Prettier version.

## Submit your contribution

1. Review `git diff` and stage the intended files. Use a short commit subject such as `docs: add CLI help examples`.
2. Push the topic branch to your fork with `git push -u origin HEAD`.
3. Open a pull request from your fork to **ibrahim-ih/random-pwd-gen → develop**. Link the issue, describe what changed and list the checks you ran. Redact examples and screenshots.
4. Respond to feedback on the same branch. A maintainer can approve CI for first-time contributors.

Leave versions, release branches, publishing and tags to the maintainer. A maintainer reviews scope, test evidence, licensing and compatibility. See [governance](GOVERNANCE.md) and the [roadmap](ROADMAP.md).
