# Logan Stewart site guidelines

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project identity

Logan Stewart’s personal site at logan-stewart.com lives in the current repository root.
Next.js 16.2.4 App Router, React 19, strict TypeScript and Tailwind CSS 4 produce a static
Cloudflare Pages export in `out/` with trailing slashes. Keep rendering at build time.
Use Server Components by default. No database, runtime data requests or server runtime.

## Design system

Follow Working Papers in `plans/web-presence/logan-stewart-com/DESIGN-DIRECTION.md`
in the FoxLayne workspace. It supersedes the historical design document.

- One identity with no persona switch or saved preferences. Paper #F5F1E8, ink #17211C,
  rust #A3401A. OS dark mode uses #090E0C, #EAF2ED and #6BBF8A. Use the variables
  in globals.css and Everforest for code in both modes.
- Self-hosted Fraunces for headings and reading, Inter for navigation and metadata,
  system monospace for code. Only the home statement uses the display size.
- Use the hanging-margin ledger. At 760px and up the centered frame holds a 152px
  date or label, 32px gap and 616px reading column. Stack on smaller screens.
  Keep at least 20px horizontal gutters and use longhands for vertical section padding.
- Plain text links, square headshots, no cards or decorative effects. Only code has a
  radius (2px). Only link color and underline color transition (160ms). Disable
  transitions for reduced motion. No motion library.
- Use sourced facts, US spelling and sentence case. Keep missing material in source
  comments only. Keep personal phone and Facebook off the site.

## Project structure

- `src/app/` contains the home, blog index, blog/[slug], resume, contact, not-found,
  RSS route, root layout, icon and global styles.
- `src/components/` holds layout (Header and Footer), brand (Fox and Headshot)
  and blog (LedgerEntry and BlogPostView) components.
- `content/blog/*.md` supplies the writing. Filenames become slugs.
- `src/data/` holds work history, projects, tags and social data. Shared types live in
  `src/types/`. Site constants, Person JSON-LD, markdown, formatting, excerpts and
  feed helpers live in `src/lib/`.
- `public/` contains local fonts, images and Cloudflare redirects. Preserve redirects
  from /projects and /work-history to /resume.
- `tests/` uses node:test and node:assert/strict with direct TypeScript imports.

## Verification

Use `npm run dev` for development. Run these gates sequentially through the host wrapper.

```sh
heavy -- npm run lint
heavy -- npm run typecheck
heavy -- npm test
heavy -- npm run build
heavy -- npm test
```

Set CHROMIUM to the Chromium executable when running the post-build tests to enable
the local browser layout checks.

Check all links, exported pages, feed and redirects. Require WCAG 2.1 AA, keyboard focus,
skip navigation and reduced motion. Check every route at 320, 390, 760, 800, 880 and
1440px in both themes. Verify scrollWidth does not exceed innerWidth, gutters are 20px
at 320 and 390, and labels align at desktop width. Check resume print preview.
Run Lighthouse on home and a post. Aim for 95+ performance (minimum 90), and require
95+ accessibility, best practices and SEO. Target LCP under 1.5s, INP under 100ms,
CLS under 0.05 and initial compressed JS under 50KB.
