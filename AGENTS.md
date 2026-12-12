# portfolio-v2

Aviral Jain's portfolio, live at https://heyaviral.com. A bento home grid,
`/work`, `/craft` (interactive UI experiments with their source), `/blogs`,
and three prose pages (`/about`, `/contact`, `/privacy`). Every page also has
a Markdown copy for agents.

This file is the one source of project rules for every coding agent.
`CLAUDE.md` only imports it, so edit the rules here and nowhere else.

## This is Next.js 16

APIs and conventions differ from older versions: `params` is a `Promise`,
middleware is `proxy.ts`, and caching defaults changed. Before you use an API
you are unsure of, read its guide in `node_modules/next/dist/docs/` and heed
deprecation notices.

## Stack

| Parameter | Value |
| --- | --- |
| Package manager | yarn (`yarn.lock`). Never add a second lockfile |
| Framework | Next.js 16, App Router, React 19, TypeScript strict |
| Styling | Tailwind v4, CSS-first config in `app/globals.css` (no `tailwind.config`) |
| Motion | `motion/react` (`motion` package). `@react-spring/web` only drives the `cobe` globe, don't add new uses |
| Icons | `lucide-react`. Brand marks are components in `components/icons/` |
| Theme | `next-themes`, `.dark` class on `html`, default dark, system theme off |
| Page transitions | `next-view-transitions`. Internal links use its `Link`, not `next/link` |
| CMS | Hygraph over GraphQL (`graphql-request`), client in `lib/hygraph.ts` |
| Code highlighting | `shiki`, on the server only (craft source view) |
| Contact form | EmailJS from the client, validated with `zod` |
| Class helper | `cn()` from `lib/utils.ts` |
| Page shell | `PageWrapper` (`max-w-6xl`, nav-clearing top padding) |

## Directories

```
app/                     routes, root layout, globals.css, sitemap, robots, llms.txt
app/craft/_registry.ts   the list of crafts. Drives the craft pages, sitemap, llms.txt and the proxy
app/api/markdown/        the Markdown copy of every page, reached through proxy.ts
components/all/          home page pieces. grid-tiles/ holds the bento tiles
components/all/grid-tiles/shared/   parts every tile reuses (TileLabel, StatusBadge, halftone, sparks, hooks)
components/all/grid-tiles/<name>-tile/   parts of one tile, beside <Name>Tile.tsx
components/crafts/<slug>/   one craft: index.tsx, its parts, and writeup.md
components/<area>/       page-specific components (work, blogs, projects, content)
components/icons/        brand SVG components
hooks/                   shared hooks, re-exported from hooks/index.ts
lib/agents/              content negotiation, Markdown renderers, page list, prose page content
lib/utils/get-*.ts       one Hygraph fetcher each
lib/spotify/             server-only Spotify "now playing"
lib/og/                  generated Open Graph cards
types/typings.d.ts       ambient CMS types (Blog, Project, Craft...), used without imports
tests/                   node:test suites, see Checks
proxy.ts                 serves Markdown for Accept: text/markdown and .md URLs
```

## Checks

Run all of these before every commit:

```bash
npx tsc --noEmit
npx eslint .
yarn test
```

Run `yarn build` too when a change touches routing, metadata, the registry,
`proxy.ts` or `next.config.mjs`. `yarn lint` runs `eslint --fix` and rewrites
files, so use `npx eslint .` to check without editing.

Tests run on Node's own runner: `tests/register.mjs` teaches it the `@/`
alias and extensionless imports, and Node strips the types. They guard:

- `home-page.test.ts`: the home grid's source order (see Home grid).
- `routes.test.ts`: `STATIC_PAGE_PATHS` matches the `app/` directory.
- `proxy.test.ts`, `accept.test.ts`: content negotiation.
- `markdown.test.ts`, `site-content.test.ts`: the Markdown copies and
  llms.txt.

A failing test means a contract broke. Fix the code, not the test, unless the
contract itself is meant to change.

## Code style

- Server components by default. Put `"use client"` on the smallest leaf that
  needs state, effects or the browser.
- Anything that reads secrets imports `"server-only"` (see `lib/spotify/`).
- Imports go through `@/`, sorted by `simple-import-sort` into groups:
  react and next, packages, `@/`, relative, styles. Let lint order them.
- Independent awaits run together in `Promise.all`.
- Fetchers catch their own errors, log with `console.error`, and return an
  empty value (`[]`, `{}`, `null`). A dead CMS must never take a page down.
  Never `console.log` in committed code.
- The theme is unknown on the server. Read it only after hydration with
  `useSyncExternalStore(subscribe, () => true, () => false)`, as
  `hooks/use-theme-switch.ts` does, or load the component with
  `dynamic(..., { ssr: false })`. Never branch markup on `window` or the
  theme during render.
- Avoid setState in effects. When it is the only way, as for platform
  detection after mount, keep the eslint disable on that one line.
- No `any`. Type CMS shapes in `types/typings.d.ts`.
- Keep a value inline when it is used once. Extract it when it is reused or
  its name explains something the expression does not.
- Delete dead code. Never comment it out.

## Code comments

Follow these roughly in every TS, TSX and CSS file:

- Always `/* */`, never `//`. In JSX that is `{/* */}`.
- `/** */` only for multi-line comments; a single-line comment stays `/* */`.
- Max 80 characters per comment line. Wrap anything longer.
- A blank line before every comment, except where it opens a block or file.

```tsx
const swap = "transition-[opacity,scale,filter] duration-300";

/* the check replaces the copy icon in the same grid cell */
const cell = "grid *:col-start-1 *:row-start-1";

/**
 * One of two icons that cross-fade on a state change. Reduced motion keeps
 * the fade and drops the scale and blur.
 */
export function swapIcon(shown: boolean) {
```

What goes in a comment:

- Say why, never what. A comment that repeats the code goes. Good ones name
  a constraint the code can't show: a browser quirk, a hydration rule, a
  contract another file depends on.
- Write plain sentences. No ticket numbers, no "added X" or "fixed Y" history,
  no `TODO` without a reason the work can't happen now.
- Older files still use `//` and single-line `/** */`. Fix the comments in
  lines you touch, but don't sweep whole files in an unrelated change.
- `eslint-disable-next-line` keeps its `//` form, since ESLint requires it.

## Styling

- Colours come from the tokens in `app/globals.css` (`background`,
  `foreground`, `primary`, `muted-foreground`, `secondary-text`, `card`,
  `border`, `ring`...). Each is an HSL triple with a light value on `:root`
  and a dark one on `.dark`. A new colour gets a token in both, not a fixed
  hex in a component.
- `dark:` follows the `.dark` class (the `@custom-variant` at the top of
  `globals.css`), the same switch as the tokens.
- Materials: `card-glass` and `card-glass-lift` for cards, `key-well`,
  `key-face`, `key-icon` and `key-gloss` for key-like surfaces, `nav-glass-*`
  for the navbar. Reuse them instead of new one-off shadows.
- Tailwind v4 gives buttons `cursor: default`. Every clickable element sets
  `cursor-pointer`, and a busy one sets `disabled:cursor-progress`.
- Focus: `focus-visible:outline-none focus-visible:ring-2` plus a ring
  colour (`ring-ring` or `ring-foreground/20`) and an offset that matches the
  surface (`ring-offset-card`, `ring-offset-background`).
- Animate `transform`, `opacity` and `filter`, never layout. Respect reduced
  motion with `useReducedMotion()` or `motion-safe:` / `motion-reduce:`.
- Wrap conditional classes in `cn()` so later classes override earlier ones.

## Accessibility

- One `<h1>` per page. On the home page it lives in `AboutTile`.
- The root layout's "Skip to content" link targets `<main id="main">`. Keep
  that id.
- Decorative images and icons get `alt=""` and `aria-hidden`. Icon-only
  buttons get an `aria-label`.
- The active nav item carries `aria-current`.
- Keyboard users get everything hover gives: a hover state has a
  `focus-visible` twin.
- Status text that changes (form errors, sent state) sits in an
  `aria-live="polite"` region that is mounted before the text arrives.

## Home grid

- `app/page.tsx` renders the bento tiles. Their visual order comes from
  `order-*` classes, so source order is free to serve reading order: the
  tile with the H1 (`AboutTile`) comes first, and `HomeSummary`, a written
  summary of the grid, follows the grid. `tests/home-page.test.ts` guards
  both.
- Tiles share one look: an illustration over little text, a small title and
  arrow pinned bottom-left (`TileLabel`), a `StatusBadge` when the tile needs
  to say what it is, and a backdrop that depicts the tile's subject. At
  rest every tile is static. On hover it gets only the `TileLabel` arrow cue
  and a shadow lift. The craft tile alone gets the burst reveal.
- Decoration never adds an API call. Draw it by hand instead of fetching it.
- Tile-specific parts live in `<name>-tile/` beside the tile. Anything two
  tiles need moves to `shared/`.

## Crafts

A craft is a small, self-contained UI experiment, shown live with its source
and a writeup on `/craft/<slug>`.

- The code stays at the level of a machine-coding round: plain state, refs
  and obvious handlers. Polish the visuals and motion, not the logic. Don't
  add branches for rare input paths. If a promise needs real branching to
  keep, drop the promise.
- No comments in craft components. `writeup.md` carries the explanation.
- `writeup.md` is short, plain prose about the idea and the one or two
  details that make it work. It must describe the current behaviour,
  including keyboard support.
- Craft pages render client-only (`ssr: false`), so crafts may use the
  browser freely.

Adding a craft touches four places, usually one commit each:

1. `components/crafts/<slug>/index.tsx` (default export) and `writeup.md`.
2. An entry in `app/craft/_registry.ts`, and a `dynamic()` import in the
   `craftComponents` map in `app/craft/[slug]/CraftViewer.tsx`.
3. A preview video in Hygraph under the same `slug`.
4. A blur placeholder in `lib/craft-placeholders.ts` (the command to make
   one is at the top of that file).

Removing one is two commits: first unregister it from the registry,
`CraftViewer` and the placeholders, then delete its folder. Its Hygraph
entry is removed by hand.

`dynamicParams` is `false`, so a slug missing from the registry is a 404.

## Content and data

- Hygraph content comes through one fetcher per type in
  `lib/utils/get-*.ts`. Queries live in the fetcher, types in
  `types/typings.d.ts`.
- `/work` revalidates daily (`export const revalidate = 86400`). A page
  without `revalidate` is static until the next deploy.
- Spotify runs server-only, cached for 30 seconds with `unstable_cache`.
- Prose for `/about`, `/contact` and `/privacy` lives in
  `lib/agents/site-content.ts`. `ContentPage` renders it as HTML and
  `lib/agents/markdown.ts` as Markdown. Edit the words there, never in a
  page, or the two copies drift apart.
- Env vars are listed in `.env.example`. Only `NEXT_PUBLIC_*` reach the
  client. Secrets never get that prefix.

## Agent layer

- `proxy.ts` negotiates on `Accept`. Browsers get HTML. A request for
  `text/markdown`, or any `.md` URL, is rewritten to `app/api/markdown/`. An
  unknown path gets a Markdown 404 that lists the real pages. HTML responses
  carry a `Link` header to their Markdown sibling and to `/llms.txt`.
- `STATIC_PAGE_PATHS` in `lib/agents/routes.ts` is the page list. A new page
  needs an entry there, a Markdown renderer in `lib/agents/markdown.ts`, a
  sitemap entry in `app/sitemap.ts`, and metadata with an `alternates.types`
  link to its `.md`.
- Craft pages come from the registry, so the sitemap, llms.txt and the proxy
  pick them up with no extra work.

## Metadata

- The root layout sets `portfolioMetadata` from `lib/metadata.ts`.
- A child segment spreads `socialMetadata({ title, description, path })`.
  Next merges metadata shallowly, so a segment that set `openGraph` by hand
  would drop the site name.
- Social images are `opengraph-image` and `twitter-image` files per segment.
  Craft cards are generated in `app/craft/[slug]/opengraph-image.tsx` from
  `lib/og/`.
