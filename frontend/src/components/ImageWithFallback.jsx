import React from 'react';

export default function ImageWithFallback({ src, alt, className, fallback = '/images/placeholder.svg' }) {
  return (
    <img
      src={src || fallback}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={(event) => {
        if (event.currentTarget.src.endsWith(fallback)) return;
        event.currentTarget.src = fallback;
      }}
    />
  );
}
