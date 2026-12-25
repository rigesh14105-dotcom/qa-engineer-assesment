#!/usr/bin/env bash
# Downloads the demo app that the suite was written for. Needs the GitHub CLI (gh), logged in.
set -euo pipefail
VERSION="${APP_VERSION:-2.3.0}"
cd "$(dirname "$0")/.."
gh release download "$VERSION" --repo saucelabs/my-demo-app-android --pattern "mda-${VERSION}-*.apk" --output app.apk --clobber
echo "Saved mobile-tests/app.apk (version $VERSION)"
