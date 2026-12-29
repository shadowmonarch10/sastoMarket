import client from './client';

// Fire-and-forget event tracking; never blocks or breaks the UI if it fails.
export function trackEvent(eventType, metadata = {}) {
  client.post('/analytics/track', { eventType, metadata }).catch(() => {});

  const gaId = import.meta.env.VITE_GA_ID;
  if (gaId && window.gtag) {
    window.gtag('event', eventType, metadata);
  }
}
