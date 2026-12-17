import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { FoxMark } from '@/components/brand/Fox';
import { formatShortDate } from '@/lib/format';
import { FOXLAYNE_URL } from '@/lib/site';
import type { BlogPostWithHtml } from '@/lib/blog';
import type { BlogPost } from '@/types';

interface BlogPostViewProps {
  post: BlogPostWithHtml;
  adjacentPosts: { prev: BlogPost | null; next: BlogPost | null };
}

export function BlogPostView({ post, adjacentPosts }: BlogPostViewProps) {
  const { prev, next } = adjacentPosts;
  return (
    <>
      <Header current="/blog/" />
      <main id="main" className="frame row">
        <Link prefetch={false} className="meta" href="/blog/">← Writing</Link>
        <article>
          <h1>{post.title}</h1>
          <p className="meta">
            <time dateTime={post.publishedAt}>{formatShortDate(post.publishedAt)}</time> · {post.readingTime} min read · {post.tags.join(' · ')}
          </p>
          <p className="meta">Logan Stewart</p>
          <div className="article-body" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
          <FoxMark className="tailpiece" />
          <p>I build this kind of thing for businesses at <a href={FOXLAYNE_URL}>FoxLayne ↗</a>.</p>
          <nav className="post-nav" aria-label="More writing">
            {prev && <Link prefetch={false} href={`/blog/${prev.id}/`}>← Older · {prev.title}</Link>}
            {next && <Link prefetch={false} href={`/blog/${next.id}/`}>Newer → · {next.title}</Link>}
          </nav>
        </article>
      </main>
    </>
  );
}
