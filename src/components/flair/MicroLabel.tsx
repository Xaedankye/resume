// Mono micro-label (DESIGN-DIRECTION-v2 section 2.3). Static text in the label voice (see src/styles/labels.css).
// Labels are structural (years, counts, dates), never claims. Pass `decorative` only for pure ornament.
import type { ReactNode } from 'react';

export type MicroLabelTag = 'span' | 'p' | 'div' | 'h2' | 'dt';

export function MicroLabel({
  children,
  as: Tag = 'span',
  className,
  decorative = false,
}: {
  children?: ReactNode;
  as?: MicroLabelTag;
  className?: string;
  decorative?: boolean;
}): ReactNode {
  if (children === undefined || children === null || children === false) return null;
  return (
    <Tag className={className ? `label ${className}` : 'label'} aria-hidden={decorative ? true : undefined}>
      {children}
    </Tag>
  );
}
