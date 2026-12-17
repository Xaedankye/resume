import Link from 'next/link';
import { preload } from 'react-dom';
import { Header } from '@/components/layout/Header';
import { Wordmark } from '@/components/flair/Wordmark';
import { NOT_FOUND_FONT_PRELOADS } from '@/lib/not-found-fonts';

export default function NotFound() {
  // The export gives this page no font preload of its own (see not-found-fonts.ts).
  for (const href of NOT_FOUND_FONT_PRELOADS) preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  return (
    <>
      <Header />
      <main id="main" className="frame">
        <h1>Not found</h1>
        <p className="reading">There is nothing at this address, so <Link prefetch={false} href="/">head back to the home page</Link>.</p>
      </main>
      <Wordmark text="404" />
    </>
  );
}
