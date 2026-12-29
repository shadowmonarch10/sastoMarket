import React from 'react';

export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 px-4 py-16 text-charcoal/70" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-marigold/30 border-t-crimson" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
