
/** Logan's headshot: the only photo on the site (BUILD-SPEC §Content dependency). */
export function Headshot({ size = 'md', priority = false }: { size?: 'sm' | 'md' | 'lg'; priority?: boolean }) {
  const px = size === 'lg' ? 92 : size === 'sm' ? 40 : 48;
  const cls = size === 'lg' ? 'avatar avatar-lg' : size === 'sm' ? 'avatar avatar-sm' : 'avatar';
  return (
    <picture className={cls}>
      {/* 192px WebP derived from /logan-photo.png (815 KB) so the byline doesn't cost LCP; PNG is the fallback. */}
      <source srcSet="/logan-photo-192.webp" type="image/webp" />
      <img
        src="/logan-photo.png"
        alt=""
        width={px}
        height={px}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  );
}
