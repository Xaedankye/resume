import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FoxMark } from '@/components/brand/Fox';
import { Headshot } from '@/components/brand/Headshot';
import { formatLongDate, tagLabel } from '@/lib/format';
import { FOXLAYNE_URL } from '@/lib/site';
import type { BlogPost } from '@/types';

interface BlogPostViewProps {
  post: BlogPost & { contentHtml?: string };
  adjacentPosts: { prev: BlogPost | null; next: BlogPost | null };
}

/** Single-post reading view (mockups/blog-post.html). Server component: no client JS. */
export function BlogPostView({ post, adjacentPosts }: BlogPostViewProps) {
  const { prev, next } = adjacentPosts;
  return (
    <>
      <Header current="/blog/" />
      <main id="main">
        <div className="post-head">
          <div className="wrap">
            <Link className="back" href="/blog/">
              &larr; All writing
            </Link>
            <div className="post-head-meta">
              {post.tags.slice(0, 2).map((tag) => (
                <span key={tag} className="tag-pill">
                  {tagLabel(tag)}
                </span>
              ))}
              {post.tags.length > 0 && <span className="dot" aria-hidden="true" />}
              <span>
                <time dateTime={post.publishedAt}>{formatLongDate(post.publishedAt)}</time> &middot;{' '}
                {post.readingTime} min read
              </span>
            </div>
            <h1 className="post-title">{post.title}</h1>
            <div className="byline">
              <Headshot size="sm" priority />
              <div className="meta">
                <strong>Logan Stewart</strong>Founder, FoxLayne LLC &middot; Northwest Arkansas
              </div>
            </div>
          </div>
        </div>

        <article className="article">
          {/* Build-time HTML from our own markdown in content/blog (remark-html), not user input. */}
          <div className="article-body" dangerouslySetInnerHTML={{ __html: post.contentHtml ?? '' }} />

          <aside className="post-cta" aria-labelledby="post-cta-h">
            <FoxMark />
            <h2 id="post-cta-h">Want this built into your business, not just read about?</h2>
            <p>
              FoxLayne is the fixed-price version of this &mdash; the hours-saved target agreed in writing before work
              starts.
            </p>
            <a className="btn btn-primary" href={FOXLAYNE_URL} target="_blank" rel="noopener">
              Work with me at FoxLayne <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </article>

        {(prev || next) && (
          <nav className="post-nav" aria-label="More writing">
            {prev && (
              <Link className="prev" href={`/blog/${prev.id}/`}>
                <span className="label">&larr; Older</span>
                {prev.title}
              </Link>
            )}
            {next && (
              <Link className="next" href={`/blog/${next.id}/`}>
                <span className="label">Newer &rarr;</span>
                {next.title}
              </Link>
            )}
          </nav>
        )}
      </main>
      <Footer spaced />
    </>
  );
}
