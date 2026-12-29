import React from 'react';

export default function EmptyState({ title, description, action }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-marigold/20 text-2xl text-crimson" aria-hidden="true">✦</div>
      <h3 className="mb-2 text-2xl font-bold">{title}</h3>
      {description && <p className="mb-6 leading-relaxed text-charcoal/70">{description}</p>}
      {action}
    </div>
  );
}
