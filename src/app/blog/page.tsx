import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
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
        <p className="reading">Short, first person, mostly about the gap between the demo and the thing that survives a Tuesday.</p>
        {Array.from(years, ([year, entries]) => (
          <section className="year" key={year}>
            <h2 className="margin">{year}</h2>
            {entries.map(post => <LedgerEntry key={post.id} post={post} />)}
          </section>
        ))}
      </main>
    </>
  );
}
