// GA4 Conversion Event Helper (safe no-op when GA4 is not loaded)
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export function trackEvent(eventName: string, params?: Record<string, string | number | boolean>) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params || {});
  } catch {
    // ignore analytics errors
  }
}

