# Changelog

Dates in local Git history from 1.2.0 through 2.2.0 are simulated for this retrospective development series. Tags are local milestones, not npm publication dates.

## 1.2.0

Repair distribution, Web Crypto sampling, strict categories and exclusions. Requires Node 22+ or modern Web Crypto.

## 2.0.0

Functional API, shared policies, validation, presets, batches and entropy metadata.

## 2.1.0

CLI, bilingual phrases, PIN strings, property testing and benchmarks.

## 2.2.0

Offline interactive bilingual site, integration examples, browser tests and installed CLI checks.

## 2.2.1

Local audit corrections with actual commit dates. Strict runtime checks now reject unknown or malformed settings. Repeat limits use constructive selection. Added the dictionary-free core entry, corrected local installation examples, expanded package and browser verification, and updated esbuild.

## 2.2.2

- Add the interactive GitHub Pages demo with three examples and copyable ESM and CommonJS snippets.
- Expand the README with a screenshot, setup instructions, API options and migration examples.
- Add a manual Pages workflow for main. Test the generated snippets on mobile and desktop layouts.

## 2.2.3

- Update the npm README with registry installation instructions and links to the live demo and package. No runtime changes.

## 2.2.4

- Automate stable releases from Git tags with Node.js 22 and 24 checks, npm trusted publishing and verification of the installed public package.
- Deploy the matching demo and attach the npm archive and SHA-256 checksum to each GitHub Release.
- Add status badges and a Gitflow guide for safe retries. The password generation API is unchanged.

## 2.3.0

### Community and open source

- Start with one of [five first contributions](https://github.com/ibrahim-ih/random-pwd-gen/labels/good%20first%20issue) or explore the [public roadmap](https://github.com/ibrahim-ih/random-pwd-gen/blob/2.3.0/ROADMAP.md).
- Add contributor, governance, support and conduct guides, issue forms, a pull request checklist and code ownership.
- Enable Discussions, private vulnerability reports, CodeQL, secret scanning and Dependabot.
- Include the community guides in the npm package. The JavaScript API and runtime dependencies are unchanged.

## 2.3.1

- Update fast-check to 5.0.1 and switch property tests to its namespace export (#19).
- Move the build to TypeScript 7.1.2 with explicit Node types and source root. Update @types/node to 26.6.12 (#20, #21).
- Upgrade actions/setup-node to v7 and actions/upload-pages-artifact to v5 (#17, #18).
- Preserve the public API, Node.js 22+ support and zero runtime dependencies.
