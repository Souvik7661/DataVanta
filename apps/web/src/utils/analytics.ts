export interface CookieConsentState {
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = 'datavanta_cookie_consent';
const ANALYTICS_LOG_KEY = 'datavanta_analytics_session';

export function getCookieConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CookieConsentState) : null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(analyticsEnabled: boolean): CookieConsentState {
  const next: CookieConsentState = {
    essential: true,
    analytics: analyticsEnabled,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage limits
  }
  if (analyticsEnabled) {
    initOptionalAnalyticsProvider();
  }
  return next;
}

let providerInitialized = false;

function initOptionalAnalyticsProvider(): void {
  if (providerInitialized || typeof window === 'undefined') return;
  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (typeof gaId === 'string' && /^G-[A-Z0-9]+$/i.test(gaId.trim())) {
    providerInitialized = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId.trim())}`;
    document.head.appendChild(script);
    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = (...args: unknown[]) => w.dataLayer?.push(args);
    w.gtag('js', new Date());
    w.gtag('config', gaId.trim(), { anonymize_ip: true });
  }
}

function recordInternalMetric(type: 'pageview' | 'event', payload: Record<string, string>): void {
  const consent = getCookieConsent();
  if (!consent?.analytics) return;

  initOptionalAnalyticsProvider();

  try {
    const w = window as unknown as {
      va?: (event: string, data?: Record<string, string>) => void;
      gtag?: (...args: unknown[]) => void;
    };
    if (typeof w.va === 'function') {
      w.va('event', { name: type, ...payload });
    }
    if (typeof w.gtag === 'function') {
      w.gtag('event', type === 'pageview' ? 'page_view' : payload.action || 'interaction', payload);
    }
    const existingRaw = sessionStorage.getItem(ANALYTICS_LOG_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as Array<Record<string, string>>) : [];
    existing.push({ type, ...payload, ts: new Date().toISOString() });
    sessionStorage.setItem(ANALYTICS_LOG_KEY, JSON.stringify(existing.slice(-50)));
  } catch {
    // ignore storage errors
  }
}

export function trackPageView(path: string, title: string): void {
  recordInternalMetric('pageview', { page_path: path, page_title: title });
}

export function trackEvent(action: string, category = 'workspace'): void {
  recordInternalMetric('event', { action, category });
}
