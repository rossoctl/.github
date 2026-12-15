# rossoctl website

The **rossoctl** website — a [Docusaurus](https://docusaurus.io/) site deployed to
GitHub Pages from this repository (`rossoctl/.github`). It hosts the landing page
(`src/pages/index.tsx`) and one docs section per core project: **Moca Docs** (`/moca/*`) and
**Cortex Docs** (`/cortex/*`).

> This repo also holds the rossoctl org's community-health files (`profile/`,
> `.github/ISSUE_TEMPLATE/`, `.github/pull_request_template.md`, and the org
> reusable workflows). Those are unrelated to the website — leave them in place.

## Docs are synced, not authored here

Neither docs section is committed in this repo. Each is synced at build time from its
project's repository, its source of truth. Edit the docs there, not here. CI runs
`npm run sync-docs` before every build (see `.github/workflows/deploy.yaml`), and a daily
cron rebuilds the site as a fallback.

The old all-in-one **Docs** section (from `rossoctl/rossoctl:docs/`) is retired from the site
(`docs: false` in `docusaurus.config.ts`). The sync still reads `rossoctl/rossoctl` for
`CONTRIBUTING.md`, the Contributing page.

### The Cortex section

The **Cortex Docs** section (`/cortex/*`) is synced from `docs/site/` in
[`rossoctl/cortex`](https://github.com/rossoctl/cortex), into `cortex-docs/` (git-ignored). Only
`docs/site/` is published. It is a short section: overview, prerequisites and get started.
Links out of it point at the file on GitHub, where the full reference lives. With
no `docs/site/index.md`, the site builds without the Cortex instance and its navbar item.

### The Moca section

The **Moca Docs** section (`/moca/*`) is synced the same way, from the `docs/` folder of
[`rossoctl/moca`](https://github.com/rossoctl/moca), into `moca/` (git-ignored):

- The sync leaves out moca's design records (`specs/`, `notes/`, `plans/`, `archive/`, `demos/`
  and `adrs/`), its draft project page (`project/`) and its guide for docs contributors
  (`CONTRIBUTING-DOCS.md`). They are kept off
  the pages and out of search.
- **Moca Sandbox only, for now.** The sync also leaves out the Moca Harness pages (`harness/`,
  `operate/harness/`, `operate/day-2/`, the Harness quickstart, `reference/configuration.md`,
  `api/CHANGELOG.md` and the two Harness explainers); the full list is `MOCA_EXCLUDED` in
  `scripts/sync-docs.sh`. They stay in `rossoctl/moca`, and links to them point at GitHub.
- Relative links that leave the published tree are rewritten to the file on GitHub
  (`scripts/rewrite-repo-links.mjs`).
- **Publish guard.** If any file to be published matches moca's denylist, the whole Moca section
  is skipped and the matching files are listed in the build log. The denylist is the built-in
  `SBX[0-9]` plus the patterns in `docs/.publish-denylist`. With no `moca/index.md`, the site
  builds without the Moca instance and its navbar item. Fix the content in `rossoctl/moca`: there
  is no bypass.
- **Versions.** `main` (the "next" version) is the default at `/moca/*`; the newest moca
  release, through the same guard, is published at `/moca/vX.Y.Z/*`, which search does not index
  (`MOCA_RELEASE` defaults to `latest`). The release tag decides the version, so a new release
  needs no change here. If `main` fails the publish guard the release alone is the default at
  `/moca/*`; with no publishable release the site shows one, unversioned section from `main`.
  Every Moca page carries a banner naming its version and linking the same page in the other one
  (`src/theme/DocVersionBanner`). The sync writes the version files (`moca_versions.json`,
  `moca_versioned_docs/`, `moca_versioned_sidebars/`, git-ignored).
- A push to `docs/` in `rossoctl/moca`, and a published moca release, send the same
  `docs-updated` dispatch.

## Running and testing locally

### Prerequisites

- **Node.js 20 or newer** (see `engines` in `package.json`).
- **npm** — this project is npm-based; a `package-lock.json` is committed. There is
  no `yarn.lock`/`pnpm-lock.yaml`, so don't use yarn or pnpm (they'd generate a
  competing lockfile). Every command below is an `npm run` script from `package.json`.

### Repositories to clone

| Repo | Why you need it |
|------|-----------------|
| [`rossoctl/.github`](https://github.com/rossoctl/.github) (this repo) | The website itself. **Required.** |
| [`rossoctl/moca`](https://github.com/rossoctl/moca) | Source of truth for the **Moca** section. **Optional**, like `rossoctl/rossoctl`. |
| [`rossoctl/rossoctl`](https://github.com/rossoctl/rossoctl) | Source of truth for the **Docs** and **Contributing** content. **Optional** — only clone it if you want to preview local, unpushed doc edits. Otherwise the sync step fetches published docs straight from GitHub. |

### Steps

```sh
# 1. Install dependencies (clean, lockfile-exact install)
npm ci

# 2. Pull the Docs + Contributing content (git-ignored, regenerated each build).
#    The moca sync asks GitHub for its latest release on every run: export a
#    token (no scopes needed) to get 5,000 requests/hour instead of 60, as
#    deploy.yaml does.
export GITHUB_TOKEN=<your-token>
#    a) From GitHub — no rossoctl clone needed (default branch: main):
npm run sync-docs
#    b) ...or from a local rossoctl clone, to preview edits you haven't pushed:
SRC_REPO=/path/to/rossoctl npm run sync-docs
#    c) Moca from a local clone or another ref (default: rossoctl/moca@main),
#       and a release (default: latest, so main stays the default at /moca/*
#       and the release goes to /moca/vX.Y.Z/*; with a local MOCA_SRC_REPO the
#       default is none, unless MOCA_RELEASE is set):
MOCA_SRC_REPO=/path/to/moca npm run sync-docs
MOCA_REF=<branch-or-tag> npm run sync-docs
MOCA_RELEASE=<vX.Y.Z|latest|none> npm run sync-docs
#    d) Cortex Docs from a local cortex clone (default: rossoctl/cortex@main):
CORTEX_SRC_REPO=/path/to/cortex npm run sync-docs

# 3. Run the dev server with hot reload (docs must be synced first — step 2)
npm start            # http://localhost:3000/.github/  (Ctrl+C to stop)
```

We do not use `npm start` to run the dev server with hot reload, because we make heavy use of the `draft` feature, which is not suppressed by `start`.

```sh
npm run build        # production build into build/  (fails on broken links, type errors)
npm run serve        # preview that build locally
npm run typecheck    # TypeScript check only (tsc, no emit)
```

## Deployment

`.github/workflows/deploy.yaml` builds and publishes to GitHub Pages on push to
`main`, on the `docs-updated` dispatch, on a daily schedule, and manually via
`workflow_dispatch`. It uploads the Docusaurus `build/` output as the Pages artifact.

Served today at `https://rossoctl.github.io/.github/`. To move to a custom domain,
set `baseUrl: '/'` in `docusaurus.config.ts` and add `static/CNAME`.

## Structure

| Path | Purpose |
|------|---------|
| `src/pages/index.tsx` | The landing page (served at `/`) |
| `cortex-docs/` | **Synced** from `rossoctl/cortex:docs/site/` (git-ignored) |
| `cortex/` | **Synced** Cortex installers, served at `/cortex/install.sh` and `/cortex/install.ps1` (git-ignored) |
| `docs/` | **Synced** from `rossoctl/rossoctl:docs/`, not published (git-ignored) |
| `moca/` | **Synced** from `rossoctl/moca:docs/` behind the publish guard (git-ignored) |
| `moca_versions.json`, `moca_versioned_*/` | **Synced** moca release, from its tag (git-ignored) |
| `contributing/` | Contributing docs instance |
| `src/`, `static/` | Theme customizations, CSS, and assets |
| `scripts/sync-docs.sh` | Docs sync from the source repos |
| `scripts/rewrite-repo-links.mjs` | Rewrites links that leave a synced tree to GitHub URLs |
| `scripts/diagrams/` | Draws the docs diagrams as light and dark SVGs, in the site's style (`python3 scripts/diagrams/render.py <out-dir> [name ...]`) |

## Contributing

Commits require **DCO sign-off** (`git commit -s`). See [`CLAUDE.md`](./CLAUDE.md)
for the sign-off and attribution policy, and enable the hook with
`git config core.hooksPath scripts/hooks`.

