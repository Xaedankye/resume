import Link from 'next/link';
import { makeExcerpt } from '@/lib/excerpt';
import type { BlogPost } from '@/types';

export function LedgerEntry({ post }: { post: BlogPost }) {
  const excerpt = makeExcerpt(post.content, 161).slice(0, 160).match(/^.*[.!?](?=\s|$)/)?.[0];
  return (
    <article className="row entry">
      <time className="label" dateTime={post.publishedAt}>{post.publishedAt}</time>
      <div>
        <h3><Link prefetch={false} href={`/blog/${post.id}/`}>{post.title}</Link></h3>
        {excerpt && <p className="excerpt">{excerpt}</p>}
        <p className="meta">{post.tags.join(' · ')}</p>
      </div>
    </article>
  );
}
