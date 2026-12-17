import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { PrintLink } from '@/components/layout/PrintLink';
import { Headshot } from '@/components/brand/Headshot';
import { YearRail } from '@/components/flair/YearRail';
import { projects } from '@/data/projects';
import { workHistory } from '@/data/workHistory';

export const metadata = {
  title: 'Resume',
  description: 'Logan Stewart’s project history and work history.',
  alternates: { canonical: '/resume/' },
};

function month(date: string): string {
  return date.replace(/^([A-Za-z]{3})[a-z]* /, '$1\u00a0');
}

// Keep the shared data intact while using shorter descriptions on the page.
const summaries: Record<string, string> = {
  'independent-contractor': 'Independent software engineering contractor delivering AI automation for enterprise clients.',
  'senior-software-architect': 'Systems Architect and Senior Manager with 15+ years of experience bridging the gap between high-capacity engineering and strategic leadership.',
  'manager-jb-hunt': 'Led multiple Agile teams developing enterprise software for logistics and transportation operations.',
};

export default function ResumePage() {
  return (
    <>
      <Header current="/resume/" />
      <main id="main" className="frame resume">
        <h1>Resume</h1>
        <div className="row">
          <Headshot />
          <div>
            <p className="lede">I’m Logan Stewart, founder of FoxLayne in Northwest Arkansas.</p>
            {/* [TODO: Logan to supply PDF] */}
            <PrintLink />
          </div>
        </div>
        <YearRail />
        <section>
          <h2 className="margin">Work</h2>
          {workHistory.map(job => (
            <article className="row entry" id={`role-${job.id}`} key={job.id}>
              <p className="meta">{month(job.startDate)} – {month(job.endDate)}</p>
              <div>
                <h3>{job.title}</h3>
                <p className="company">{job.company} · {job.location}</p>
                <p>{summaries[job.id] ?? job.description}</p>
                <ul>{job.highlights.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
            </article>
          ))}
        </section>
        <section>
          <h2 className="margin">Projects</h2>
          {projects.map(project => (
            <article className="reading entry" key={project.id}>
              <h3>{project.title}</h3>
              <p>{project.description.replace(/ *— */, ', ')}</p>
              <p className="meta">{project.techStack.join(', ')}</p>
            </article>
          ))}
        </section>
        <section className="row">
          <h2 className="margin">Contact</h2>
          <Link prefetch={false} href="/contact/">Get in touch</Link>
        </section>
      </main>
    </>
  );
}
