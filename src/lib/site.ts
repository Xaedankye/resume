export const SITE_URL = 'https://logan-stewart.com';
export const FOXLAYNE_URL = 'https://foxlayne.ai';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/logan-stewart-767a4a170';
export const GITHUB_URL = 'https://github.com/Xaedankye';
export const EMAIL_URL = 'mailto:xaedankye@gmail.com';

export const SITE_TITLE = 'Logan Stewart';
export const SITE_DESCRIPTION =
  'Logan Stewart builds fixed-price AI automation for real businesses at FoxLayne, and writes about how — and why effort beats hype every time.';

/** schema.org Person, rendered as JSON-LD in the root layout (BUILD-SPEC §Content model additions). */
export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Logan Stewart',
  url: SITE_URL,
  image: `${SITE_URL}/logan-photo.png`,
  sameAs: [LINKEDIN_URL, GITHUB_URL],
  worksFor: {
    '@type': 'Organization',
    name: 'FoxLayne',
    url: FOXLAYNE_URL,
  },
} as const;
