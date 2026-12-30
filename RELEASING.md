# Stable releases

## Gitflow without pull requests

1. Merge finished feature branches into develop with a merge commit. Start release/X.Y.Z from develop, or hotfix/X.Y.Z from main for a production fix.
2. Run `npm version X.Y.Z --no-git-tag-version`. Add a nonempty `## X.Y.Z` section in CHANGELOG.md. Commit the manifest, lock file, notes and final fixes on the release branch.
3. Run the commands below from a clean checkout after replacing the example version. For a hotfix, change the branch prefix too. Fetch remote changes before merging.

```sh
version=2.2.4
branch="release/$version"
git switch "$branch"
npm ci
npm run check
npm test
npm run smoke
npm run browser
npm audit --audit-level=high
git switch main
git merge --no-ff "$branch"
git tag -a "$version" -m "random-pwd-gen $version"
git switch develop
git merge --no-ff "$branch"
git push --atomic origin main develop "refs/tags/$version"
```

Use a fresh stable tag without a v prefix. Never move a published tag. Push one release at a time using your user account. Direct pushes require the repository's existing bypass permission.

## Automation

Branch pushes run Verify. Stable tags run Publish npm, serialized with up to 100 pending runs. The tag must be reachable from main and match package.json. The workflow rejects rollbacks, runs the Node 22/24 matrix and checks the packed archive. Only the publish job requests the npm OIDC credential. Keep the npm trusted publisher bound to ibrahim-ih/random-pwd-gen and publish.yml. No npm secret is required.

The workflow checks the public latest version, archive integrity, installation, README, imports and CLI for up to ten minutes of propagation. It deploys the tested HTML and verifies the public bytes before creating a GitHub Release from the changelog with the registry archive and SHA-256 checksum. GitHub provides source archives. Allow stable version tags in the github-pages environment. Keep tag creation restricted to trusted maintainers.

## Recovery

Prefer **Re-run failed jobs** on the original release run, especially if main has advanced. To repeat the entire workflow manually, select **Publish npm** on main and enter the exact tag. The current main tree must match it. An identical archive is skipped. A conflicting archive or newer latest version stops the run. Never overwrite an existing version. Inspect discrepancies before issuing a new patch.

For a site-only retry, run **GitHub Pages** on main at the latest npm version. For an interrupted GitHub Release, rerun the failed job. Existing assets must match. Missing assets are added before the draft is published. If immutable assets conflict, investigate without deleting or replacing them.
