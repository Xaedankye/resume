import type { Experience } from '@/types';

// Year rail data (DESIGN-DIRECTION-v2 section 3.4). Pure: no React, no clock.
// Years come only from the work history, so the rail can never drift from the list under it.

export type RailJob = Pick<Experience, 'id' | 'title' | 'company' | 'startDate' | 'endDate'>;

export interface RailYear {
  year: number;
  // The role to link to when a role starts this year; null for a plain tick.
  role: { id: string; title: string; company: string } | null;
}

// Dates in the data read like "August 2015". Date.parse reads those in local time and
// getFullYear reads them back in local time, so the year is stable in every timezone.
function yearOf(date: string): number | null {
  const time = Date.parse(date);
  return Number.isNaN(time) ? null : new Date(time).getFullYear();
}

export function railYears(jobs: readonly RailJob[]): RailYear[] {
  const starts = new Map<number, RailJob>();
  let first = Infinity;
  let last = -Infinity;
  for (const job of jobs) {
    const start = yearOf(job.startDate);
    if (start === null) continue;
    // The first job listed for a year wins; the data lists newest first.
    if (!starts.has(start)) starts.set(start, job);
    first = Math.min(first, start);
    last = Math.max(last, start);
    // "Present" is not a date: it never stretches the rail to today.
    const end = job.endDate.trim().toLowerCase() === 'present' ? null : yearOf(job.endDate);
    if (end !== null) last = Math.max(last, end);
  }
  const years: RailYear[] = [];
  for (let year = first; year <= last; year += 1) {
    const job = starts.get(year);
    years.push({ year, role: job ? { id: job.id, title: job.title, company: job.company } : null });
  }
  return years;
}
