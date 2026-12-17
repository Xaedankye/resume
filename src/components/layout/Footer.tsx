import { EMAIL_URL, FOXLAYNE_URL, GITHUB_URL, LINKEDIN_URL } from '@/lib/site';

export function Footer() {
  return (
    <footer className="frame meta">
      <p>
        © 2026 Logan Stewart · <a href="/rss.xml">RSS</a> · <a href={GITHUB_URL}>GitHub ↗</a> ·{' '}
        <a href={LINKEDIN_URL}>LinkedIn ↗</a> · <a href={EMAIL_URL}>Email</a>
      </p>
      <p>Northwest Arkansas. Automation consulting at <a href={FOXLAYNE_URL}>foxlayne.ai ↗</a>.</p>
    </footer>
  );
}
