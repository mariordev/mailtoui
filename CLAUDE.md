# MailtoUI

## Commands

- `npm run check`: every check (lint, format, tests, the library build, the size budget, the built package tests (imported by name, the script-tag build loaded by a deferred tag, and the modal's style isolation from the page, in the installed Google Chrome), and the docs site build). CI, the Publish workflow, and `prepublishOnly` run the same list.
- `npm run dev`: the site's Playground page, with every modal scenario and a panel for every option, loading the library from `src/`.
- `npm run docs:dev`: the website, built from `docs/` by VitePress.
- `npm run format`: Prettier, which owns formatting.

## Releasing

- Publishing a full GitHub release (tag `vX.Y.Z`, matching `package.json`'s version) runs the Publish workflow. It stages the version on npm as `latest`, with provenance through npm trusted publishing, only when the tagged commit is on `master` and the version is newer than npm's `latest`. The version goes live once a maintainer approves it on npm with 2FA; then the Pages workflow is run by hand from `master` to deploy the site. Prereleases don't run it, and aren't published to npm.
- 2.x is published only from that workflow, never with `npm publish` from a laptop. 1.x is no longer maintained (1.0.4 is its last release). If it is ever reopened, its releases are published by hand from the `1.x` branch with `npm publish --tag v1`, so they never take `latest`.
