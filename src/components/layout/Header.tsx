'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FoxMark } from '@/components/brand/Fox';
import { FOXLAYNE_URL } from '@/lib/site';

const NAV = [
  { href: '/blog/', label: 'Writing' },
  { href: '/#build', label: 'Work' },
  { href: '/#before', label: 'About' },
] as const;

interface HeaderProps {
  /** Path of the current section, for aria-current. */
  current?: string;
}

export function Header({ current }: HeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-nav">
      <div className="nav-inner">
        <Link className="brand" href="/">
          <FoxMark />
          Logan Stewart
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current === item.href ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="nav-cta">
          <button
            type="button"
            className="hamburger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? '✕' : '☰'}
          </button>
          <a className="btn btn-ghost btn-sm" href={FOXLAYNE_URL} target="_blank" rel="noopener">
            Work with me <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <nav id="mobile-menu" className="mobile-menu" data-open={open} aria-label="Mobile">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
