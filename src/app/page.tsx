import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FoxMark } from '@/components/brand/Fox';
import { Headshot } from '@/components/brand/Headshot';
import { PostCard } from '@/components/blog/PostCard';
import { getAllBlogPosts } from '@/lib/blog';
import { FOXLAYNE_URL } from '@/lib/site';

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M7 17 17 7M7 7h10v10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function HomePage() {
  const latest = getAllBlogPosts().slice(0, 3);

  return (
    <>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="hero-grain" aria-hidden="true" />
          <FoxMark className="hero-watermark" />
          <div className="wrap hero-inner">
            <span className="kicker">
              <span className="rule" aria-hidden="true" />
              Field notes from Northwest Arkansas
            </span>
            <div className="hero-copy">
              <h1>Most AI advice is theater. I ship the boring part that holds up.</h1>
              <p className="lede">
                I&rsquo;m Logan Stewart. FoxLayne is where I build fixed-price AI automation for real businesses &mdash;
                this is where I write about how, and why effort beats hype every time.
              </p>
              <div className="cta-row">
                <a className="btn btn-primary" href="#writing">
                  Read the latest
                </a>
                <a className="btn btn-ghost" href={FOXLAYNE_URL} target="_blank" rel="noopener">
                  Work with me <ArrowUpRight />
                </a>
              </div>
              <div className="byline">
                <Headshot priority />
                <div className="meta">
                  <strong>Logan Stewart</strong>Builder. Writes about shipping AI that doesn&rsquo;t need a leash.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="build" aria-labelledby="build-h">
          <div className="wrap">
            <span className="eyebrow">What I build</span>
            <h2 className="h2" id="build-h">
              Three things, one approval gate
            </h2>
            <p className="section-lede">
              Everything here runs on the same rule: nothing goes out without a person checking it first.
            </p>
            <div className="build-grid">
              <div className="build-card">
                <span className="tag">Consulting</span>
                <h3>FoxLayne</h3>
                <p>
                  Fixed-price AI automation for Northwest Arkansas businesses &mdash; a Roadmap, then a Build, with the
                  hours-saved target agreed in writing before work starts.
                </p>
                <a className="out" href={FOXLAYNE_URL} target="_blank" rel="noopener">
                  foxlayne.ai &rarr;
                </a>
              </div>
              <div className="build-card">
                <span className="tag">Product</span>
                <h3>FoxLayne Realty</h3>
                <p>
                  An AI lead-handling platform for real estate brokerages, built from the same system I ran for a
                  9-agent Northwest Arkansas brokerage.
                </p>
                <a className="out" href="https://realty.foxlayne.ai" target="_blank" rel="noopener">
                  realty.foxlayne.ai &rarr;
                </a>
              </div>
              <div className="build-card">
                <span className="tag">How FoxLayne runs</span>
                <h3>The agent fleet</h3>
                <p>
                  I run FoxLayne itself on a small team of AI agents that hand work to each other, with my approval
                  required before anything important goes out. Same gate every client gets.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="writing" aria-labelledby="writing-h">
          <div className="wrap">
            <span className="eyebrow">Lately</span>
            <h2 className="h2" id="writing-h">
              What I&rsquo;m writing about
            </h2>
            <p className="section-lede">
              Short, first-person, and mostly about the gap between the AI demo and the thing that survives contact
              with a Tuesday.
            </p>
            <div className="post-grid">
              {latest.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
            <Link className="see-all" href="/blog/">
              See all writing &rarr;
            </Link>
          </div>
        </section>

        <section className="sec" id="before" aria-labelledby="before-h">
          <div className="wrap">
            <span className="eyebrow">Before FoxLayne</span>
            <h2 className="h2" id="before-h">
              Logan Stewart
            </h2>
            <div className="before">
              <Headshot size="lg" />
              <div className="before-body">
                <p>
                  I led engineering teams through an event-driven order-management rebuild, a multi-partner logistics
                  tracking engine, and an external-facing freight platform used by enterprise shippers &mdash;
                  architecture, migrations, and the Agile transformation that came with scaling the org around them.
                </p>
                <p>
                  Before FoxLayne, I built and ran an AI lead-handling system for a 9-agent Northwest Arkansas
                  brokerage. The lesson that stuck: a system only pays off if the team actually uses it.
                </p>
                <p>
                  <Link href="/resume/">See the full project history &amp; work history &rarr;</Link>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="cta" aria-labelledby="cta-h">
          <div className="wrap">
            <div className="cta-band">
              <FoxMark />
              <h2 className="h2" id="cta-h">
                Want something built, not just read about?
              </h2>
              <p>
                FoxLayne is where the writing turns into working automation &mdash; fixed price, approval gate
                included.
              </p>
              <a className="btn btn-primary" href={FOXLAYNE_URL} target="_blank" rel="noopener">
                Work with me at FoxLayne <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
