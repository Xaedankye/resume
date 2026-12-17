import { Header } from '@/components/layout/Header';
import { EMAIL_URL, FOXLAYNE_URL, GITHUB_URL, LINKEDIN_URL } from '@/lib/site';

export const metadata = { title: 'Contact', alternates: { canonical: '/contact/' } };

export default function ContactPage() {
  return (
    <>
      <Header current="/contact/" />
      <main id="main" className="frame">
        <h1>Contact</h1>
        <p className="reading lede">Reach me by email, on LinkedIn, or on GitHub.</p>
        <dl>
          <div className="row">
            <dt className="margin">Email</dt>
            <dd><a href={EMAIL_URL}>{EMAIL_URL.slice(7)}</a></dd>
          </div>
          <div className="row">
            <dt className="margin">LinkedIn</dt>
            <dd><a href={LINKEDIN_URL}>Logan Stewart ↗</a></dd>
          </div>
          <div className="row">
            <dt className="margin">GitHub</dt>
            <dd><a href={GITHUB_URL}>Xaedankye ↗</a></dd>
          </div>
        </dl>
        <p className="reading">For consulting work, start at <a href={FOXLAYNE_URL}>FoxLayne ↗</a>.</p>
      </main>
    </>
  );
}
