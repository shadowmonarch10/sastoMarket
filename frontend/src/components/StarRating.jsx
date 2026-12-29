import React from 'react';

export default function StarRating({ rating = 0, count }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <div className="flex items-center gap-1 text-sm">
      <span className="flex text-marigold-dark" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => {
          const fill = Math.max(0, Math.min(1, value - index)) * 100;
          return (
            <span
              key={index}
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: `linear-gradient(90deg, rgb(var(--color-brass-dark)) ${fill}%, rgb(var(--color-dark-wood) / 0.2) ${fill}%)`, WebkitTextFillColor: 'transparent' }}
            >
              ★
            </span>
          );
        })}
      </span>
      <span className="text-charcoal/70">{value ? value.toFixed(1) : 'No ratings'}{count ? ` (${count})` : ''}</span>
    </div>
  );
}
