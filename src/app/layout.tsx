import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { BrandDefs } from '@/components/brand/Fox';
import { Footer } from '@/components/layout/Footer';
import { personJsonLd, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/site';

// Self-hosted (public/fonts, OFL-1.1). next/font/local emits the woff2 into the build;
// no Google Fonts or CDN request at build or run time.
const fraunces = localFont({
  src: [
    { path: '../../public/fonts/Fraunces-normal-variable.woff2', weight: '300 900', style: 'normal' },
    { path: '../../public/fonts/Fraunces-italic-variable.woff2', weight: '300 900', style: 'italic' },
  ],
  variable: '--font-fraunces',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

const inter = localFont({
  src: [{ path: '../../public/fonts/Inter-normal-variable.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

// Labels only (11px caps), never LCP, so no preload. Falls back to the code stack via --font-label.
const geistMono = localFont({
  src: [{ path: '../../public/fonts/GeistMono-400-latin.woff2', weight: '400', style: 'normal' }],
  variable: '--font-geist-mono',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: '%s | Logan Stewart' },
  description: SITE_DESCRIPTION,
  authors: [{ name: 'Logan Stewart', url: SITE_URL }],
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': [{ url: '/rss.xml', title: 'Logan Stewart — Writing' }] },
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Logan Stewart',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F1E8' },
    { media: '(prefers-color-scheme: dark)', color: '#090E0C' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${geistMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          // Static, build-time constant: no user input reaches this string.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <BrandDefs />
        {children}
        <Footer />
        <script dangerouslySetInnerHTML={{ __html: `
          document.addEventListener("click", function (event) {
            if (event.target.id === "print") {
              event.preventDefault();
              window.print();
            }
          });
        ` }} />
      </body>
    </html>
  );
}
