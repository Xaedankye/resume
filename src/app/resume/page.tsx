import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ProjectsExplorer } from '@/components/resume/ProjectsExplorer';
import { WorkHistory } from '@/components/resume/WorkHistory';
import { ReducedMotion } from '@/components/motion/ReducedMotion';

export const metadata: Metadata = {
  title: 'Resume',
  description: 'Logan Stewart’s project history and work history.',
  alternates: { canonical: '/resume/' },
};

/** Merged /projects + /work-history (SITEMAP §Routes). Restyled to tokens only; not remocked. */
export default function ResumePage() {
  return (
    <>
      <Header />
      <main id="main">
        <ReducedMotion>
          <div className="wrap page-head">
            <span className="eyebrow">Resume</span>
            <h1>Project history &amp; work history</h1>
          </div>
          <div className="wrap" style={{ paddingTop: 24 }}>
            {/* ProjectsExplorer reads ?selected= / ?tag= via useSearchParams, which needs a Suspense boundary in a static export. */}
            <Suspense fallback={null}>
              <ProjectsExplorer />
            </Suspense>
          </div>
          <WorkHistory />
        </ReducedMotion>
      </main>
      <Footer />
    </>
  );
}
