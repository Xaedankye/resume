export function Headshot() {
  return (
    <picture className="portrait">
      <source srcSet="/logan-photo-192.webp" type="image/webp" />
      <img src="/logan-photo.png" alt="Logan Stewart" width={96} height={96} decoding="async" />
    </picture>
  );
}
