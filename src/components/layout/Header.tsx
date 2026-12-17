import Link from 'next/link';
import { FoxMark } from '@/components/brand/Fox';
import { FOXLAYNE_URL } from '@/lib/site';

const pages = { '/blog/': 'Writing', '/resume/': 'Resume', '/contact/': 'Contact' };

export function Header({ current }: { current?: keyof typeof pages }) {
  return (
    <header className="frame masthead">
      <Link prefetch={false} href="/" className="wordmark"><FoxMark />Logan Stewart</Link>
      <nav aria-label="Main">
        {Object.entries(pages).map(([href, title]) => (
          <Link prefetch={false} key={href} href={href} aria-current={current === href ? 'page' : undefined}>{title}</Link>
        ))}
        <a href={FOXLAYNE_URL}>FoxLayne ↗</a>
      </nav>
    </header>
  );
}
