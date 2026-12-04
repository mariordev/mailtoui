# MailtoUI

## Commands

- `npm run check`: every check (lint, format, tests, the library build, the size budget, the package import test, and the docs site build). CI and `prepublishOnly` run the same list.
- `npm run dev`: the demo pages in `demo/`, loading the library from `src/`.
- `npm run docs:dev`: the website, built from `docs/` by VitePress.
- `npm run format`: Prettier, which owns formatting.

## Releasing

- Publishing a full GitHub release (tag `vX.Y.Z`, matching `package.json`'s version) runs the Publish workflow, which publishes to npm with provenance through npm trusted publishing, and the Pages workflow, which deploys the site. Prereleases run neither.
- Never run `npm publish` from a laptop: the package is published only from that workflow.
