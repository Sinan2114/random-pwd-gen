#!/usr/bin/env bash
set -euo pipefail
: "${VERSION:?}" "${GH_TOKEN:?}"
file="random-pwd-gen-$VERSION.tgz"
awk -v heading="## $VERSION" '/^## / {active=($0==heading);next} active' CHANGELOG.md > notes.md
grep -q '[^[:space:]]' notes.md
printf '\n[Install from npm](https://www.npmjs.com/package/random-pwd-gen/v/%s) · [Live demo](https://ibrahim-ih.github.io/random-pwd-gen/)\n\n```sh\nnpm install random-pwd-gen@%s\n```\n' "$VERSION" "$VERSION" >> notes.md
curl -fsSL --retry 4 "https://registry.npmjs.org/random-pwd-gen/-/$file" -o "$file"
integrity=$(npm view "random-pwd-gen@$VERSION" dist.integrity)
test "sha512-$(openssl dgst -sha512 -binary "$file" | openssl base64 -A)" = "$integrity"
sha256sum "$file" > SHA256SUMS.txt
if ! gh release view "$VERSION" >/dev/null 2>&1; then
  gh release create "$VERSION" --verify-tag --draft --title "random-pwd-gen $VERSION" --notes-file notes.md
fi
mkdir -p existing
for asset in "$file" SHA256SUMS.txt; do
  if gh release view "$VERSION" --json assets --jq '.assets[].name' | grep -Fx "$asset"; then
    gh release download "$VERSION" --pattern "$asset" --dir existing
    cmp "$asset" "existing/$asset"
  else
    gh release upload "$VERSION" "$asset"
  fi
done
if [[ "$(gh release view "$VERSION" --json isDraft --jq .isDraft)" == true ]]; then
  gh release edit "$VERSION" --draft=false --latest --notes-file notes.md
fi
gh release view "$VERSION" --json url,isDraft,assets --jq '{url,isDraft,files:[.assets[].name]}'
