import { EMAIL_URL, FOXLAYNE_URL, GITHUB_URL, LINKEDIN_URL } from '@/lib/site';

// The lines are named so the stylesheet can fix them at phone widths (`.foot-line` in globals.css).
export function Footer() {
  return (
    <footer className="frame meta">
      <p>
        <span className="foot-line">© 2026 Logan Stewart</span>
        <span className="foot-sep"> · </span>
        <span className="foot-line">
          <a href="/rss.xml">RSS</a> · <a href={GITHUB_URL}>GitHub ↗</a> · <a href={LINKEDIN_URL}>LinkedIn ↗</a> ·{' '}
          <a href={EMAIL_URL}>Email</a>
        </span>
      </p>
      <p>
        <span className="foot-line">Northwest Arkansas.</span>{' '}
        <span className="foot-line">
          Automation consulting at <a href={FOXLAYNE_URL}>foxlayne.ai ↗</a>.
        </span>
      </p>
    </footer>
  );
}
