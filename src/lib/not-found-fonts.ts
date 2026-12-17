// The static export of the 404 page gets no font preload: Next's font manifest has an entry for
// `_not-found/page`, but the not-found boundary renders under a different path, so `404.html` ships
// without the `<link rel="preload" as="font">` tags every other page has. The fonts then arrive after
// first paint, and the swap shifts the page (Lighthouse mobile CLS 0.12 on /404/, QA round 1).
//
// These are the hashed files next/font emits for the two faces the 404 uses. The hash changes when a
// font file changes: tests/footer-shift.test.ts compares this list with the preloads of the exported
// home page and fails with the new names, so a stale entry cannot ship.
export const NOT_FOUND_FONT_PRELOADS: readonly string[] = [
  '/_next/static/media/Fraunces_normal_variable-s.p.0d~wx4ick7e4j.woff2',
  '/_next/static/media/Inter_normal_variable-s.p.055ydel_y7o6i.woff2',
];
