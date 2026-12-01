"use client";

/** Глифы брендов ИТЛЕ — белые иконки внутри цветных diamond-марок. */
export function BrandGlyph({ type = "fork" }) {
  if (type === "hat") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 13.2a3.4 3.4 0 1 1 .6-6.7A3.8 3.8 0 0 1 12 3.6a3.8 3.8 0 0 1 4.4 2.9 3.4 3.4 0 1 1 .6 6.7v3.6H7v-3.6Z" />
        <path d="M7 18.6h10v1.6H7z" />
      </svg>
    );
  }

  if (type === "box") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.8 20.2 7v10L12 21.2 3.8 17V7L12 2.8Z" />
        <path d="M3.8 7 12 11.2 20.2 7M12 11.2v10" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3v7.5a2 2 0 0 0 2 2h1V21M9 3v9.5" />
      <path d="M17.5 3c1.6 1.2 2.3 3 2.3 5.2 0 1.8-.6 3.2-1.8 4.2v8.6" />
    </svg>
  );
}

/** Марка бренда: цветной diamond с белым глифом. */
export default function BrandMark({ glyph = "fork", color = "orange" }) {
  return (
    <span className={`it-brand__mark it-brand__mark--${color}`}>
      <BrandGlyph type={glyph} />
    </span>
  );
}
