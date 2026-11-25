export interface RssItem {
  title: string;
  link: string;
  /** `YYYY-MM-DD` */
  pubDate: string;
  description: string;
}

export interface RssFeed {
  title: string;
  siteUrl: string;
  description: string;
  items: RssItem[];
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function rfc822(isoDate: string): string {
  return new Date(`${isoDate.slice(0, 10)}T00:00:00Z`).toUTCString();
}

/** Standard RSS 2.0 document (with an atom:link self reference). */
export function buildRssXml(feed: RssFeed): string {
  const site = feed.siteUrl.replace(/\/$/, '');
  const items = feed.items
    .map(
      (item) => `    <item>
      <title>${esc(item.title)}</title>
      <link>${esc(item.link)}</link>
      <guid isPermaLink="true">${esc(item.link)}</guid>
      <pubDate>${rfc822(item.pubDate)}</pubDate>
      <description>${esc(item.description)}</description>
    </item>`,
    )
    .join('\n');
  const lastBuild = feed.items[0] ? `\n    <lastBuildDate>${rfc822(feed.items[0].pubDate)}</lastBuildDate>` : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(feed.title)}</title>
    <link>${esc(site)}/</link>
    <description>${esc(feed.description)}</description>
    <language>en-us</language>${lastBuild}
    <atom:link href="${esc(site)}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
}
