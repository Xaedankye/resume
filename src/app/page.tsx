import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Headshot } from '@/components/brand/Headshot';
import { HeroPlate } from '@/components/flair/HeroPlate';
import { LedgerEntry } from '@/components/blog/LedgerEntry';
import { getAllBlogPosts } from '@/lib/blog';
import { buildFox } from '@/lib/hero/fox';
import { EMAIL_URL, FOXLAYNE_URL, GITHUB_URL, LINKEDIN_URL, SITE_TITLE } from '@/lib/site';

const statement = 'Logan Stewart builds fixed-price AI automation for businesses in Northwest Arkansas, and writes about what holds up.';

export default function HomePage() {
  const split = statement.startsWith(SITE_TITLE) ? SITE_TITLE.length : 0;
  return (
    <>
      <Header />
      <main id="main" className="frame home">
        <div className="row introduction">
          <h1 className="wide statement"><strong>{statement.slice(0, split)}</strong>{statement.slice(split)}</h1>
          <Headshot />
          <p className="lede">
            I’m the founder of <a href={FOXLAYNE_URL}>FoxLayne ↗</a>.
            My <Link prefetch={false} href="/resume/">résumé</Link> covers the projects and my <Link prefetch={false} href="/blog/">writing</Link> covers the work behind them.
          </p>
        </div>
        <HeroPlate faces={buildFox().triangles} />
        <section>
          <h2 className="margin">Writing</h2>
          {getAllBlogPosts().slice(0, 3).map(post => <LedgerEntry key={post.id} post={post} />)}
          <p className="reading"><Link prefetch={false} href="/blog/">All writing</Link> · <a href="/rss.xml">RSS</a></p>
        </section>
        <section className="row">
          <h2 className="margin">Building</h2>
          <div className="building">
            <p><a href={FOXLAYNE_URL}>FoxLayne ↗</a> builds fixed-price AI automation for Northwest Arkansas businesses. We agree on the hours-saved target in writing before work starts.</p>
            <p><a href="https://realty.foxlayne.ai">FoxLayne Realty ↗</a> is an AI lead-handling platform for real estate brokerages, built from the same system I ran for a 9-agent Northwest Arkansas brokerage.</p>
            <p><a href={FOXLAYNE_URL}>The agent fleet ↗</a>. I run FoxLayne itself on a small team of AI agents that hand work to each other, with my approval required before anything important goes out.</p>
          </div>
        </section>
        <section className="row">
          <h2 className="margin">Before</h2>
          <div>
            <p>I led engineering teams through an event-driven order-management rebuild, a multi-partner logistics tracking engine, and an external-facing freight platform used by enterprise shippers. My <Link prefetch={false} href="/resume/">résumé</Link> covers the architecture, migrations, and the Agile transformation that came with scaling the org around them.</p>
            <p>Before FoxLayne, I built and ran an AI lead-handling system for a 9-agent Northwest Arkansas brokerage. The lesson that stuck was that a system only pays off if the team actually uses it.</p>
          </div>
        </section>
        <section className="row">
          <h2 className="margin">Elsewhere</h2>
          <p><a href={GITHUB_URL}>GitHub ↗</a> · <a href={LINKEDIN_URL}>LinkedIn ↗</a> · <a href="/rss.xml">RSS</a> · <a href={EMAIL_URL}>Email</a></p>
        </section>
      </main>
    </>
  );
}
