'use client';

// Replaces the global inline print script. Without JS it falls back to the #main anchor, as before.
export function PrintLink() {
  return (
    <a
      id="print"
      href="#main"
      onClick={(event) => {
        event.preventDefault();
        window.print();
      }}
    >
      Print or save as PDF
    </a>
  );
}
