// 404 cropped wordmark (DESIGN-DIRECTION-v2 section 3.6). CSS only; decorative, so hidden from
// assistive tech. The page text and its one link carry the meaning.
export function Wordmark({ text }: { text: string }) {
  return (
    <div className="crop-mark" aria-hidden="true">
      <span>{text}</span>
    </div>
  );
}
