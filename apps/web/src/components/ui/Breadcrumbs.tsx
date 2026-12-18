import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import type { ScreenView } from '../../types';
import { getBreadcrumbs } from '../../utils/routing';

interface BreadcrumbsProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  currentScreen,
  onNavigate,
  className = '',
}) => {
  const items = getBreadcrumbs(currentScreen);
  if (items.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className={`mb-4 text-xs text-slate-400 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.screen}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />}
              {isLast ? (
                <span aria-current="page" className="font-semibold text-slate-200">
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.screen);
                  }}
                  className="inline-flex items-center gap-1 hover:text-white underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 rounded px-1"
                >
                  {idx === 0 && <Home className="w-3 h-3" aria-hidden="true" />}
                  <span>{item.label}</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
