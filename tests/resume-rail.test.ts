import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { railYears } from '../src/lib/yearRail.ts';
import { workHistory } from '../src/data/workHistory.ts';

// Resume year rail and 404 wordmark (DESIGN-DIRECTION-v2 sections 3.4, 3.6).
// Pure HTML and CSS: no canvas, no client JS on these pages.

const read = (path: string): string => readFileSync(path, 'utf8');

const job = (id: string, startDate: string, endDate: string) =>
  ({ id, title: `Title ${id}`, company: `Company ${id}`, startDate, endDate });

// --- derivation (railYears) ----------------------------------------------------------

test('the rail spans first start year to last year and links the years a role starts', () => {
  const years = railYears(workHistory);
  // Expected values are the design's own worked example (section 3.4), not recomputed.
  assert.deepEqual(years.map(entry => entry.year),
    [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]);
  assert.deepEqual(years.filter(entry => entry.role).map(entry => entry.year), [2015, 2018, 2020, 2025, 2026]);
  const byYear = Object.fromEntries(years.map(entry => [entry.year, entry.role?.id ?? null]));
  assert.equal(byYear[2015], 'senior-software-engineer');
  assert.equal(byYear[2018], 'manager-jb-hunt');
  assert.equal(byYear[2020], 'manager-ii');
  assert.equal(byYear[2025], 'senior-software-architect');
  assert.equal(byYear[2026], 'independent-contractor');
});

test('years come from the data: a different history gives a different rail', () => {
  const years = railYears([job('a', 'March 2010', 'June 2012'), job('b', 'June 2012', 'Present')]);
  assert.deepEqual(years.map(entry => entry.year), [2010, 2011, 2012]);
  assert.deepEqual(years.map(entry => entry.role?.id ?? null), ['a', null, 'b']);
});

test('Present is ignored: it never stretches the rail to the current year', () => {
  const years = railYears([job('a', 'January 2001', 'Present')]);
  assert.deepEqual(years.map(entry => entry.year), [2001]);
  assert.equal(railYears([job('a', 'January 2001', ' present ')]).length, 1);
});

test('an end date after the last start year extends the rail', () => {
  const years = railYears([job('a', 'January 2001', 'March 2004')]);
  assert.deepEqual(years.map(entry => entry.year), [2001, 2002, 2003, 2004]);
});

test('two roles starting in one year link the first listed; unparseable dates are skipped', () => {
  const years = railYears([job('new', 'May 2020', 'Present'), job('old', 'January 2020', 'May 2020'), job('bad', 'sometime', 'later')]);
  assert.deepEqual(years.map(entry => entry.year), [2020]);
  assert.equal(years[0].role?.id, 'new');
  assert.deepEqual(railYears([]), []);
  assert.deepEqual(railYears([job('bad', 'sometime', 'Present')]), []);
});

// --- wiring in the source -------------------------------------------------------------

test('YearRail and Wordmark are server components with no scripts', () => {
  for (const name of ['YearRail', 'Wordmark']) {
    const source = read(`src/components/flair/${name}.tsx`);
    assert.match(source, new RegExp(`export function ${name}\\b`), name);
    assert.doesNotMatch(source, /['"]use client['"]|useEffect|useState|<script|<canvas|dangerouslySetInnerHTML/, name);
  }
});

test('the rail reads workHistory and links to the role anchors the resume page sets', () => {
  const rail = read('src/components/flair/YearRail.tsx');
  assert.match(rail, /from '@\/data\/workHistory'/);
  assert.match(rail, /railYears\(/);
  assert.doesNotMatch(rail, /\b(19|20)\d\d\b/, 'no hard-coded year in the component');
  assert.match(rail, /href=\{`#role-\$\{[^}]+\}`\}/);
  const page = read('src/app/resume/page.tsx');
  assert.match(page, /<YearRail\s*\/>/);
  assert.match(page, /<article[^>]*\bid=\{`role-\$\{job\.id\}`\}/);
  assert.ok(page.indexOf('<YearRail') < page.indexOf('workHistory.map'), 'rail sits above the work list');
});

test('print hides the rail; screen styles never reach the v1 print rules', () => {
  const css = read('src/styles/timeline.css');
  const print = css.match(/@media\s+print\s*\{([\s\S]*)\}\s*$/)?.[1] ?? '';
  assert.match(print, /\.rail\s*\{[^}]*display\s*:\s*none/);
  // The v1 print rules in globals.css stay as they were: only the rail is added to print.
  const v1Print = read('src/app/globals.css').split('@media print')[1] ?? '';
  assert.match(v1Print, /\.masthead, footer, #print, \.skip-link \{ display:none; \}/);
  assert.doesNotMatch(v1Print, /\.rail/, 'the rail rule lives in timeline.css, not in the v1 print block');
});

test('the 404 is one sentence with one link home and an aria-hidden wordmark', () => {
  const page = read('src/app/not-found.tsx');
  assert.match(page, /<Wordmark\b/);
  assert.equal(page.match(/<Link\b/g)?.length, 1, 'one link in the page body (the header is a separate component)');
  assert.match(page, /<Link\b[^>]*href="\/"/);
  const wordmark = read('src/components/flair/Wordmark.tsx');
  assert.match(wordmark, /aria-hidden="true"/);
  assert.match(wordmark, /404/);
  const css = read('src/styles/wordmark.css');
  assert.match(css, /overflow\s*:\s*hidden/);
  assert.match(css, /font-size\s*:\s*clamp\(/);
  assert.doesNotMatch(css, /animation|transition|@keyframes|position\s*:\s*(fixed|sticky)/);
});

test('the story CSS stays plain: no motion, no scripts, no new tokens', () => {
  for (const name of ['timeline', 'wordmark']) {
    const css = read(`src/styles/${name}.css`);
    assert.doesNotMatch(css, /animation|@keyframes|transition|@import|url\(/, name);
    assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, `${name}: colours come from the existing tokens`);
  }
});

// --- exported pages (run after a build) -----------------------------------------------

const skip = !existsSync('out');

test('exported /resume/ links every role-start year to a real work entry and has no canvas', { skip }, () => {
  const html = read('out/resume/index.html');
  assert.doesNotMatch(html, /<canvas/);
  const rail = html.match(/<nav[^>]*class="rail"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
  assert.ok(rail, 'rail markup present');
  const hrefs = [...rail.matchAll(/href="#(role-[^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(hrefs.length, 5);
  for (const target of hrefs) assert.match(html, new RegExp(`<article[^>]*\\bid="${target}"`), target);
  for (const year of ['2015', '2018', '2020', '2025', '2026']) assert.match(rail, new RegExp(`>${year}<`), year);
});

test('exported /404.html has one sentence of copy, one link in main, and an aria-hidden wordmark', { skip }, () => {
  const html = read('out/404.html');
  assert.doesNotMatch(html, /<canvas/);
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
  assert.equal(main.match(/<a\b/g)?.length, 1);
  assert.match(main, /<a[^>]* href="\/"/);
  assert.equal(main.match(/<p\b/g)?.length, 1);
  assert.match(html, /<[a-z]+[^>]*aria-hidden="true"[^>]*>\s*(?:<[^>]+>\s*)*404\b/);
});
