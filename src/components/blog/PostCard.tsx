import Link from 'next/link';
import type { BlogPost } from '@/types';
import { formatShortDate } from '@/lib/format';
import { makeExcerpt } from '@/lib/excerpt';
import { tagLabel } from '@/lib/format';

/** Writing card: one-line meta (short date · read time), tags on their own chip row. */
export function PostCard({ post, headingLevel = 3 }: { post: BlogPost; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <Link className="post-card" href={`/blog/${post.id}/`}>
      <div className="post-meta">
        <time dateTime={post.publishedAt}>{formatShortDate(post.publishedAt)}</time>
        <span className="dot" aria-hidden="true" />
        <span>{post.readingTime} min read</span>
      </div>
      {post.tags.length > 0 && (
        <div className="chip-row">
          {post.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="tag-pill">
              {tagLabel(tag)}
            </span>
          ))}
        </div>
      )}
      <Heading>{post.title}</Heading>
      <p>{makeExcerpt(post.content, 170)}</p>
      <span className="read-more" aria-hidden="true">
        Read the post →
      </span>
    </Link>
  );
}
