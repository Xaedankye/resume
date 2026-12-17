import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { MicroLabel } from '@/components/flair/MicroLabel';
import { LedgerEntry } from '@/components/blog/LedgerEntry';
import { getAllBlogPosts } from '@/lib/blog';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Everything Logan Stewart has written: AI automation, engineering, and the gap between the demo and the thing that holds up.',
  alternates: { canonical: '/blog/' },
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();

  const years = Map.groupBy(posts, post => post.publishedAt.slice(0, 4));
  return (
    <>
      <Header current="/blog/" />
      <main id="main" className="frame">
        <h1>Writing</h1>
        <MicroLabel as="p" className="count">{posts.length} {posts.length === 1 ? 'post' : 'posts'}</MicroLabel>
        <p className="reading">Short, first person, mostly about the gap between the demo and the thing that survives a Tuesday.</p>
        {Array.from(years, ([year, entries]) => (
          <section className="year" key={year}>
            <MicroLabel as="h2">{year}</MicroLabel>
            {entries.map(post => <LedgerEntry key={post.id} post={post} />)}
          </section>
        ))}
      </main>
    </>
  );
}
