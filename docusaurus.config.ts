import fs from 'node:fs';
import path from 'node:path';
import {themes as prismThemes} from 'prism-react-renderer';
import type {Config, PluginConfig} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// === Moca ===
// moca/ is synced from rossoctl/moca:docs/ by scripts/sync-docs.sh (git-ignored).
// The sync skips it when the content fails the publish guard, so the Moca docs
// instance and its navbar item exist only when moca/index.md does: a skipped
// sync builds the site exactly as before.
//
// Versions: the sync also publishes the newest moca release, writing
// moca_versions.json and the moca_versioned_* folders (git-ignored, like moca/):
//
//   moca/ (main)       -> /moca/*            labelled "next" (the default)
//   the newest release -> /moca/vX.Y.Z/*     labelled "vX.Y.Z"
//
// moca changes quickly, so the docs default to the next version (main) and the
// latest release is one route away. With no publishable "next" content (main
// failed the publish guard), the release alone is the default at /moca/*. With
// no publishable release, moca/ is the only version and stays at /moca/*.
// src/theme/DocVersionBanner says which one a reader is on.
const mocaVersionsFile = path.join(__dirname, 'moca_versions.json');
const MOCA_RELEASE: string | undefined = fs.existsSync(mocaVersionsFile)
  ? JSON.parse(fs.readFileSync(mocaVersionsFile, 'utf8'))[0]
  : undefined;
const MOCA_NEXT = fs.existsSync(path.join(__dirname, 'moca', 'index.md'));
const MOCA_ENABLED = MOCA_NEXT || MOCA_RELEASE !== undefined;
const mocaPlugins: PluginConfig[] = MOCA_ENABLED
  ? [
      [
        '@docusaurus/plugin-content-docs',
        {
          id: 'moca',
          path: 'moca',
          routeBasePath: 'moca',
          sidebarPath: './sidebarsMoca.ts',
          // A release's pages are fixed at its tag: link the file there. Fixes
          // go to main, and so into the next release.
          editUrl: ({version, docPath}: {version: string; docPath: string}) =>
            version === 'current'
              ? `https://github.com/rossoctl/moca/edit/main/docs/${docPath}`
              : `https://github.com/rossoctl/moca/blob/v${version}/docs/${docPath}`,
          ...(MOCA_RELEASE
            ? MOCA_NEXT
              ? {
                  // main is the default at /moca/*; the release sits at its
                  // version path.
                  lastVersion: 'current',
                  includeCurrentVersion: true,
                  versions: {
                    current: {label: 'next', path: ''},
                    [MOCA_RELEASE]: {label: `v${MOCA_RELEASE}`, path: `v${MOCA_RELEASE}`},
                  },
                }
              : {
                  // main failed the publish guard while the release passed it:
                  // publish the release alone, as the default, rather than
                  // nothing.
                  lastVersion: MOCA_RELEASE,
                  includeCurrentVersion: false,
                  versions: {
                    [MOCA_RELEASE]: {label: `v${MOCA_RELEASE}`, path: ''},
                  },
                }
            : {}),
        },
      ],
    ]
  : [];

// === Cortex ===
// cortex-docs/ is synced from rossoctl/cortex:docs/site/ by scripts/sync-docs.sh
// (git-ignored). Like Moca, the instance and its navbar item exist only when the
// sync wrote cortex-docs/index.md. It is served at /cortex/*, next to the
// installers the sync copies to /cortex/install.sh and /cortex/install.ps1.
const CORTEX_ENABLED = fs.existsSync(path.join(__dirname, 'cortex-docs', 'index.md'));
const cortexPlugins: PluginConfig[] = CORTEX_ENABLED
  ? [
      [
        '@docusaurus/plugin-content-docs',
        {
          id: 'cortex',
          path: 'cortex-docs',
          routeBasePath: 'cortex',
          sidebarPath: './sidebarsCortex.ts',
          editUrl: ({docPath}: {docPath: string}) =>
            `https://github.com/rossoctl/cortex/edit/main/docs/site/${docPath}`,
        },
      ],
    ]
  : [];

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'rossoctl',
  tagline: 'Scalable, secure primitives for building agent systems.',
  favicon: 'img/favicon.svg',

  // Which docs sections this build has, for client code. The landing page
  // (src/pages/index.tsx) links a project card to its docs only when they
  // exist, the way the navbar and footer do, and to GitHub otherwise.
  customFields: {
    mocaDocs: MOCA_ENABLED,
    cortexDocs: CORTEX_ENABLED,
  },

  // Note: the `future.v4`/`experimental_faster` (Rspack) bundler is intentionally
  // NOT enabled — it requires the extra @docusaurus/faster native package. The
  // default webpack bundler keeps this setup minimal and portable. Re-add
  // `@docusaurus/faster` + `future: { experimental_faster: true }` if build
  // speed becomes a concern.

  // Published to GitHub Pages at the custom domain https://www.rossoctl.dev
  // (HTTPS enforced; the domain lives in static/CNAME). A custom domain serves
  // at the root, so baseUrl is '/'. Netlify PR previews also serve at the root;
  // DEPLOY_PRIME_URL sets the preview's canonical url.
  url: process.env.DEPLOY_PRIME_URL || 'https://www.rossoctl.dev',
  baseUrl: '/',
  organizationName: 'rossoctl', // GitHub org that owns the repo
  projectName: '.github', // repo name

  // Relaxed to 'warn' so the docs synced from rossoctl/rossoctl:docs/ (which
  // still contain some cross-repo relative links) don't fail the Pages build.
  // Tighten to 'throw' once the upstream docs links are cleaned up.
  onBrokenLinks: 'warn',

  markdown: {
    // 'detect' = .md files render as (lenient) CommonMark, .mdx as MDX. Lets the
    // synced upstream GitHub-flavored .md render without MDX parse errors on bare
    // '<', '{', or raw HTML. Our own .mdx pages keep MDX powers.
    format: 'detect',
    mermaid: true, // render ```mermaid fenced blocks as diagrams (used by the docs)
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        // The old all-in-one Docs section (synced from rossoctl/rossoctl:docs/)
        // is retired from the site: the navbar now carries one docs section per
        // project, Moca Docs and Cortex Docs. `docs: false` stops Docusaurus from
        // generating any /docs/* routes. versioned_docs/ and versions.json stay
        // in the repo, unused, until they are removed for good.
        docs: false,
        // No local blog.
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          filename: 'sitemap.xml',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    // Offline, build-time full-text search. No external service.
    // Moca's release pages repeat the default "next" pages, so only the default
    // is indexed once there is a release: a search finds each page once, in the
    // version readers land on.
    [
      require.resolve('docusaurus-lunr-search'),
      {
        languages: ['en'],
        excludeRoutes: MOCA_RELEASE && MOCA_NEXT ? [`/moca/v${MOCA_RELEASE}/**`] : [],
      },
    ],
    // Dedicated docs instance for the Contributing section, so /contributing
    // renders with the SAME layout as docs (breadcrumb, content position,
    // typography) instead of a bespoke standalone page. Same pattern llm-d
    // uses for its Community section.
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'contributing',
        path: 'contributing',
        routeBasePath: 'contributing',
        sidebarPath: './sidebarsContributing.ts',
        editUrl: 'https://github.com/Ibrahim2595/rossoctl-website/tree/main/',
      },
    ],
    // Cortex docs instance: content synced from rossoctl/cortex:docs/site/ by
    // scripts/sync-docs.sh, served at /cortex/* (see "=== Cortex ===" above).
    ...cortexPlugins,
    // Moca docs instance: content synced from rossoctl/moca by
    // scripts/sync-docs.sh, served at /moca/* (see "=== Moca ===" above).
    ...mocaPlugins,
    // Moca explainers: docs/**/*.html in rossoctl/moca are self-contained
    // pages the docs plugin does not route. Copy them next to the page that
    // links them, in every published version (see "=== Moca ===" above).
    ...(MOCA_ENABLED
      ? [
          () => ({
            name: 'moca-html-pages',
            postBuild: async ({outDir}: {outDir: string}) => {
              const copyHtml = (from: string, to: string) => {
                if (!fs.existsSync(from)) return;
                // Never replace a page the docs plugin built: a source
                // docs/**/index.html would otherwise silently win over index.md.
                fs.cpSync(from, to, {
                  recursive: true,
                  force: false,
                  errorOnExist: true,
                  filter: (src) =>
                    fs.statSync(src).isDirectory() || src.endsWith('.html'),
                });
              };
              if (MOCA_RELEASE) {
                const releaseHtml = path.join(
                  __dirname,
                  'moca_versioned_docs',
                  `version-${MOCA_RELEASE}`,
                );
                if (MOCA_NEXT) {
                  // next is the default at /moca/*; the release goes to its
                  // version path, beside it.
                  copyHtml(path.join(__dirname, 'moca'), path.join(outDir, 'moca'));
                  copyHtml(releaseHtml, path.join(outDir, 'moca', `v${MOCA_RELEASE}`));
                } else {
                  copyHtml(releaseHtml, path.join(outDir, 'moca'));
                }
              } else {
                copyHtml(path.join(__dirname, 'moca'), path.join(outDir, 'moca'));
              }
            },
          }),
        ]
      : []),
    // Copies cortex/ (synced by scripts/sync-docs.sh) to build/cortex/, so
    // /cortex/install.sh is served as a real file. `static/` can't be used:
    // it's committed, and this file must not be.
    () => ({
      name: 'cortex-installer',
      postBuild: async ({outDir}) =>
        fs.cpSync(path.join(__dirname, 'cortex'), path.join(outDir, 'cortex'), {
          recursive: true,
        }),
    }),
  ],

  // Enables Mermaid diagram rendering (paired with markdown.mermaid: true).
  themes: ['@docusaurus/theme-mermaid'],

  themeConfig: {
    image: 'img/logo.svg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'rossoctl',
      logo: {
        alt: 'rossoctl',
        src: 'img/logo.svg',
        // clicking the logo/title goes to '/', the landing page
      },
      items: [
        // One docs section per project. Each is present only when its content
        // was synced (see MOCA_ENABLED and CORTEX_ENABLED).
        ...(MOCA_ENABLED
          ? [
              {
                type: 'docSidebar' as const,
                sidebarId: 'mocaSidebar',
                docsPluginId: 'moca',
                position: 'left' as const,
                label: 'Moca Docs',
              },
            ]
          : []),
        ...(CORTEX_ENABLED
          ? [
              {
                type: 'docSidebar' as const,
                sidebarId: 'cortexSidebar',
                docsPluginId: 'cortex',
                position: 'left' as const,
                label: 'Cortex Docs',
              },
            ]
          : []),
        {
          // Live GitHub star count (icon + "N stars"), fetched client-side.
          // See src/components/GitHubStars + theme/NavbarItem/ComponentTypes.
          type: 'custom-gitHubStars',
          position: 'right',
          repo: 'rossoctl/rossoctl',
        },
      ],
    },
    footer: {
      style: 'dark',
      logo: {
        alt: 'rossoctl',
        src: 'img/logo.svg',
        width: 22,
        height: 22,
      },
      // Brand + a left-aligned row of links, no copyright.
      links: [
        {
          items: [
            ...(MOCA_ENABLED ? [{label: 'Moca Docs', to: '/moca/'}] : []),
            ...(CORTEX_ENABLED ? [{label: 'Cortex Docs', to: '/cortex/'}] : []),
            {label: 'GitHub', href: 'https://github.com/rossoctl'},
            {label: 'Contributing', to: '/contributing'},
          ],
        },
      ],
    },
    // One diagram style for every Mermaid diagram on the site, matching the
    // landing page: IBM Plex, white cards with a thin border, red for rossoctl
    // components (`class X accent`), red-outlined groups. Mermaid's 'base' theme
    // takes these variables in both colour modes; src/css/custom.css
    // ("DIAGRAMS") re-colours them for dark mode and styles the classes.
    mermaid: {
      theme: {light: 'base', dark: 'base'},
      options: {
        fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        themeVariables: {
          fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
          fontSize: '14px',
          primaryColor: '#ffffff',
          primaryBorderColor: '#c6c6c6',
          primaryTextColor: '#161616',
          lineColor: '#8d8d8d',
          clusterBkg: 'rgba(238, 0, 0, 0.03)',
          clusterBorder: '#ee0000',
          edgeLabelBackground: '#f2f2f2',
          tertiaryColor: '#f2f2f2',
        },
        flowchart: {curve: 'basis', padding: 14, nodeSpacing: 36, rankSpacing: 44, htmlLabels: true},
      },
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'yaml', 'json', 'go'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
