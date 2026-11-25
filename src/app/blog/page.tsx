import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PostCard } from '@/components/blog/PostCard';
import { getAllBlogPosts } from '@/lib/blog';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Everything Logan Stewart has written: AI automation, engineering, and the gap between the demo and the thing that holds up.',
  alternates: { canonical: '/blog/' },
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();

  return (
    <>
      <Header current="/blog/" />
      <main id="main">
        <div className="wrap page-head">
          <span className="eyebrow">Writing</span>
          <h1>Everything I&rsquo;ve written</h1>
          <p className="section-lede">
            Short, first-person, and mostly about the gap between the AI demo and the thing that survives contact with
            a Tuesday. Also on <a href="/rss.xml" style={{ color: 'var(--brand-text)', textDecoration: 'underline' }}>RSS</a>.
          </p>
        </div>
        <section className="sec" style={{ paddingTop: 8 }} aria-label="All posts">
          <div className="wrap">
            {posts.length === 0 ? (
              <p className="section-lede">No posts yet.</p>
            ) : (
              <div className="post-grid">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} headingLevel={2} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
