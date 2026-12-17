import Link from 'next/link';
import { Header } from '@/components/layout/Header';

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="frame">
        <h1>Not found</h1>
        <p className="reading"><Link prefetch={false} href="/blog/">Writing</Link> · <Link prefetch={false} href="/resume/">Resume</Link></p>
      </main>
    </>
  );
}
