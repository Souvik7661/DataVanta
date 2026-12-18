import { useEffect } from 'react';
import type { ScreenView } from '../types';
import { SCREEN_PATHS } from '../utils/routing';
import { trackPageView } from '../utils/analytics';

interface PageSeoMeta {
  title: string;
  description: string;
  indexable: boolean;
}

const SEO_METADATA: Record<ScreenView, PageSeoMeta> = {
  landing: {
    title: 'DataVanta — Corporate Data Operations Studio',
    description:
      'DataVanta automates Excel, CSV, and SQL cleansing inside isolated per-employee databases with explicit access grants and verified Power BI, XLSX, and PDF deliverables.',
    indexable: true,
  },
  auth: {
    title: 'Employee Login & Sign In | DataVanta',
    description:
      'Register a new employee workspace database or log in securely to access your isolated DataVanta automation studio.',
    indexable: true,
  },
  dashboard: {
    title: 'Workspace Overview | DataVanta',
    description:
      'Manage your isolated personal database, review dataset quality metrics, and control colleague access grants in DataVanta.',
    indexable: false,
  },
  upload: {
    title: 'Upload Dataset | DataVanta',
    description:
      'Ingest Excel (.xlsx, .xls), CSV, TSV, or JSON datasets directly into your encrypted personal DataVanta workspace database.',
    indexable: false,
  },
  profile: {
    title: 'Dataset Quality Profile | DataVanta',
    description:
      'Inspect schema types, duplicate rows, anomalies, and quality scores before running automated cleaning steps.',
    indexable: false,
  },
  builder: {
    title: 'AI Workflow Builder | DataVanta',
    description:
      'Build deterministic data cleaning and transformation pipelines tailored to your uploaded dataset schema.',
    indexable: false,
  },
  approve: {
    title: 'Cryptographic Workflow Approval | DataVanta',
    description:
      'Audit SHA-256 workflow hashes and authorize deterministic pipeline execution in your corporate workspace.',
    indexable: false,
  },
  execution: {
    title: 'Pipeline Execution Progress | DataVanta',
    description:
      'Track deterministic transformation steps, formula sanitization, and live artifact generation in DataVanta.',
    indexable: false,
  },
  results: {
    title: 'Clean Output Reader & Deliverables | DataVanta',
    description:
      'Read cleaned tables interactively and download verified XLSX, CSV, and PDF executive deliverables.',
    indexable: false,
  },
  privacy: {
    title: 'Privacy Policy | DataVanta',
    description:
      'Learn how DataVanta protects employee credentials, isolated databases, uploaded spreadsheets, cookies, and analytics privacy.',
    indexable: true,
  },
  terms: {
    title: 'Terms & Conditions | DataVanta',
    description:
      'Review the terms governing employee workspace accounts, cross-employee data sharing permissions, and enterprise usage of DataVanta.',
    indexable: true,
  },
  notfound: {
    title: '404 Page Not Found | DataVanta',
    description: 'The requested DataVanta page could not be found. Return to the home page or open your dashboard.',
    indexable: false,
  },
};

function getSiteOrigin(): string {
  const configured = import.meta.env.VITE_SITE_URL;
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    return window.location.origin;
  }
  return 'https://datavanta.app';
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string): void {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function usePageSeo(screen: ScreenView, customPath?: string): void {
  useEffect(() => {
    const meta = SEO_METADATA[screen] || SEO_METADATA.landing;
    const slug = customPath || SCREEN_PATHS[screen] || '/';
    const canonicalUrl = `${getSiteOrigin()}${slug}`;

    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('name', 'robots', meta.indexable ? 'index, follow' : 'noindex, nofollow');
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);
    setCanonical(canonicalUrl);

    trackPageView(slug, meta.title);
  }, [screen, customPath]);
}
