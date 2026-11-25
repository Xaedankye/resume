import Link from 'next/link';
import { FoxMark } from '@/components/brand/Fox';
import { EMAIL_URL, FOXLAYNE_URL, GITHUB_URL, LINKEDIN_URL } from '@/lib/site';

export function Footer({ spaced = false }: { spaced?: boolean }) {
  return (
    <footer className={spaced ? 'site-footer spaced' : 'site-footer'}>
      <div className="wrap">
        <div className="foot-grid">
          <Link className="brand" href="/">
            <FoxMark />
            Logan Stewart
          </Link>
          <nav className="foot-links" aria-label="Footer">
            <Link href="/blog/">Writing</Link>
            <a href="/rss.xml">RSS</a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener">
              LinkedIn
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener">
              GitHub
            </a>
            <a href={EMAIL_URL}>Email</a>
          </nav>
        </div>
        <p className="legal">
          © {new Date().getFullYear()} Logan Stewart. Northwest Arkansas. Automation consulting at{' '}
          <a href={FOXLAYNE_URL}>foxlayne.ai</a>.
        </p>
      </div>
    </footer>
  );
}
