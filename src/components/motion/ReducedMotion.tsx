'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * framer-motion ignores the CSS prefers-reduced-motion rule (its animations are JS-driven).
 * reducedMotion="user" makes every motion.* descendant honour the OS setting (BUILD-SPEC §Accessibility).
 */
export function ReducedMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
