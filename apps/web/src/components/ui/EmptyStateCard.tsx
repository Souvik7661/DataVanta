import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { NeoButton } from '../NeoButton';

interface EmptyStateCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

export const EmptyStateCard: React.FC<EmptyStateCardProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="bg-[#0E1019] p-12 rounded-[32px] border border-slate-800/80 text-center flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto my-12 shadow-[0_0_40px_rgba(0,0,0,0.8)] font-sans">
      <div className="w-16 h-16 rounded-3xl bg-red-950/60 text-red-400 border border-red-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.25)]">
        <Icon className="w-8 h-8" />
      </div>
      <div>
        <h2 className="text-xl font-black text-white">{title}</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">{description}</p>
      </div>
      <NeoButton variant="primary" onClick={onAction} className="px-6 py-2.5 text-xs">
        <span>{actionLabel}</span>
      </NeoButton>
    </div>
  );
};
