import { getAllBlogPosts } from '@/lib/blog';
import { makeExcerpt } from '@/lib/excerpt';
import { buildRssXml } from '@/lib/rss';
import { SITE_URL } from '@/lib/site';

// Rendered once at build time into out/rss.xml (static export).
export const dynamic = 'force-static';

export function GET(): Response {
  const xml = buildRssXml({
    title: 'Logan Stewart — Writing',
    siteUrl: SITE_URL,
    description: 'Field notes from Northwest Arkansas on shipping AI automation that holds up.',
    items: getAllBlogPosts().map((post) => ({
      title: post.title,
      link: `${SITE_URL}/blog/${post.id}/`,
      pubDate: post.publishedAt,
      description: makeExcerpt(post.content, 280),
    })),
  });
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
