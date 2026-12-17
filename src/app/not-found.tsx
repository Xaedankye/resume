import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Wordmark } from '@/components/flair/Wordmark';

export default function NotFound() {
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
