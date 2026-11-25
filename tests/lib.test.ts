import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatShortDate, formatLongDate, tagLabel } from '../src/lib/format.ts';
import { makeExcerpt } from '../src/lib/excerpt.ts';
import { buildRssXml } from '../src/lib/rss.ts';
import { personJsonLd, SITE_URL } from '../src/lib/site.ts';

test('formatShortDate uses a short month and stays timezone-stable', () => {
  assert.equal(formatShortDate('2026-06-09'), 'Jun 9, 2026');
  assert.equal(formatShortDate('2026-04-30'), 'Apr 30, 2026');
});

test('formatLongDate spells the month out', () => {
  assert.equal(formatLongDate('2026-06-09'), 'June 9, 2026');
});

test('tagLabel title-cases kebab tags and upper-cases AI', () => {
  assert.equal(tagLabel('ai'), 'AI');
  assert.equal(tagLabel('engineering-culture'), 'Engineering Culture');
  assert.equal(tagLabel('architecture'), 'Architecture');
});

test('makeExcerpt skips headings, strips markdown and cuts on a word boundary', () => {
  const md = '# Title Here\n\nEvery **AI** demo looks like [magic](https://x.y). Someone types a prompt.\n\nSecond para.';
  assert.equal(makeExcerpt(md, 200), 'Every AI demo looks like magic. Someone types a prompt.');
  const cut = makeExcerpt('one two three four five six', 14);
  assert.equal(cut, 'one two three…');
});

test('buildRssXml emits RSS 2.0 with escaped items', () => {
  const xml = buildRssXml({
    title: 'Logan Stewart',
    siteUrl: 'https://logan-stewart.com',
    description: 'Writing',
    items: [
      { title: 'A & B <C>', link: 'https://logan-stewart.com/blog/a/', pubDate: '2026-06-09', description: 'x "y"' },
    ],
  });
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<rss version="2.0"/);
  assert.match(xml, /<title>A &amp; B &lt;C&gt;<\/title>/);
  assert.match(xml, /<pubDate>Tue, 09 Jun 2026 00:00:00 GMT<\/pubDate>/);
  assert.match(xml, /<guid isPermaLink="true">https:\/\/logan-stewart.com\/blog\/a\/<\/guid>/);
  assert.match(xml, /<atom:link href="https:\/\/logan-stewart.com\/rss.xml" rel="self"/);
});

test('personJsonLd carries the required schema.org Person fields', () => {
  const ld = JSON.parse(JSON.stringify(personJsonLd));
  assert.equal(ld['@context'], 'https://schema.org');
  assert.equal(ld['@type'], 'Person');
  assert.equal(ld.name, 'Logan Stewart');
  assert.equal(ld.url, SITE_URL);
  assert.equal(ld.image, 'https://logan-stewart.com/logan-photo.png');
  assert.deepEqual(ld.sameAs, [
    'https://www.linkedin.com/in/logan-stewart-767a4a170',
    'https://github.com/Xaedankye',
  ]);
  assert.deepEqual(ld.worksFor, { '@type': 'Organization', name: 'FoxLayne', url: 'https://foxlayne.ai' });
});
