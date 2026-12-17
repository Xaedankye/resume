# Logan Stewart

Source for [logan-stewart.com](https://logan-stewart.com): Logan's writing, resume and contact page, set as
"working papers": one reading column, a hanging-margin ledger, no cards or buttons.

## Stack

- Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS 4
- Static export to `out/` (`output: 'export'`, trailing slashes), hosted on Cloudflare Pages. No database or server runtime.
- Self-hosted fonts in `public/fonts/` (Fraunces, Inter, Geist Mono for labels; SIL OFL 1.1, licence text beside each)
- [OGL](https://github.com/oframe/ogl) for the single WebGL plate on Home, loaded lazily after idle
- Blog posts are Markdown in `content/blog/`; filenames become slugs

## Development

```bash
npm ci            # no flags needed
npm run dev       # dev server at localhost:3000
npm run lint
npm run typecheck
npm test          # node:test; export checks run only when out/ exists
npm run build     # writes the static site to out/
```

Run `npm test` again after `npm run build` to include the export checks.

## Content

- Writing: add a Markdown file to `content/blog/`
- Work history and projects: `src/data/workHistory.ts`, `src/data/projects.ts`
- Redirects (`/projects`, `/work-history` to `/resume/`): `public/_redirects`

## Layout of the source

- `src/app/` routes, root layout, global styles
- `src/components/` layout, brand, blog and flair (plate, year rail, wordmark, micro-labels)
- `src/lib/hero/` the plate's geometry, scene, tier gate and controller
- `src/styles/` per-feature stylesheets imported from `src/app/globals.css`

## Deployment

The site is a direct upload of `out/`; Cloudflare does not build the repository.

```bash
npm run build
npm run deploy    # wrangler pages deploy out
```

Design notes and agent guidelines: `AGENTS.md`.
