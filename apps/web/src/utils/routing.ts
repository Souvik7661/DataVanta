import type { ScreenView } from '../types';

export const SCREEN_PATHS: Record<ScreenView, string> = {
  landing: '/',
  auth: '/login',
  dashboard: '/dashboard',
  upload: '/upload',
  profile: '/datasets',
  builder: '/workflows',
  approve: '/approvals',
  execution: '/execution',
  results: '/results',
  privacy: '/privacy',
  terms: '/terms',
  notfound: '/404',
};

const PATH_ALIASES: Record<string, ScreenView> = {
  '/': 'landing',
  '/index.html': 'landing',
  '/login': 'auth',
  '/signin': 'auth',
  '/auth': 'auth',
  '/dashboard': 'dashboard',
  '/upload': 'upload',
  '/datasets': 'profile',
  '/profile': 'profile',
  '/workflows': 'builder',
  '/builder': 'builder',
  '/approvals': 'approve',
  '/approve': 'approve',
  '/execution': 'execution',
  '/results': 'results',
  '/privacy': 'privacy',
  '/privacy-policy': 'privacy',
  '/terms': 'terms',
  '/terms-and-conditions': 'terms',
  '/404': 'notfound',
};

export function pathToScreen(pathname: string): ScreenView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return PATH_ALIASES[clean.toLowerCase()] ?? 'notfound';
}

export interface BreadcrumbItem {
  label: string;
  screen: ScreenView;
  href: string;
}

export function getBreadcrumbs(screen: ScreenView): BreadcrumbItem[] {
  const home: BreadcrumbItem = { label: 'Home', screen: 'landing', href: '/' };
  if (screen === 'landing') return [];

  if (screen === 'auth') {
    return [home, { label: 'Employee Access', screen: 'auth', href: '/login' }];
  }
  if (screen === 'privacy') {
    return [home, { label: 'Privacy Policy', screen: 'privacy', href: '/privacy' }];
  }
  if (screen === 'terms') {
    return [home, { label: 'Terms & Conditions', screen: 'terms', href: '/terms' }];
  }
  if (screen === 'notfound') {
    return [home, { label: 'Page Not Found', screen: 'notfound', href: '/404' }];
  }

  const dash: BreadcrumbItem = { label: 'Dashboard', screen: 'dashboard', href: '/dashboard' };
  if (screen === 'dashboard') return [home, dash];

  const workspaceLabels: Partial<Record<ScreenView, string>> = {
    upload: 'Upload Data',
    profile: 'Dataset Profile',
    builder: 'AI Workflow Builder',
    approve: 'Review & Approve',
    execution: 'Execution Progress',
    results: 'Results & Reader',
  };

  return [
    home,
    dash,
    {
      label: workspaceLabels[screen] || 'Workspace',
      screen,
      href: SCREEN_PATHS[screen],
    },
  ];
}
