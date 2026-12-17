import { workHistory } from '@/data/workHistory';
import { railYears, type RailJob } from '@/lib/yearRail';

// Resume year-numeral rail (DESIGN-DIRECTION-v2 section 3.4). Server-rendered HTML and CSS only.
// Years that start a role link to that role's entry; the others are plain tick marks. The work
// list below is the full content, so the rail is a navigation aid and hidden in print.
export function YearRail({ jobs = workHistory }: { jobs?: readonly RailJob[] }) {
  return (
    <nav className="rail" aria-label="Jump to a role by start year">
      <ol>
        {railYears(jobs).map(({ year, role }) =>
          role ? (
            <li key={year} data-role>
              <a href={`#role-${role.id}`} aria-label={`${year}: ${role.title}, ${role.company}`}>{year}</a>
            </li>
          ) : (
            <li key={year} aria-hidden="true">{year}</li>
          ),
        )}
      </ol>
    </nav>
  );
}
