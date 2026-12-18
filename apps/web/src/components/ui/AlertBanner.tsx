import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface AlertBannerProps {
  variant: 'error' | 'success';
  message: string;
  action?: React.ReactNode;
  className?: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant,
  message,
  action,
  className = '',
}) => {
  const isError = variant === 'error';
  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-left ${
        isError
          ? 'bg-red-950/60 border-red-500/40 text-red-200'
          : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
      } ${className}`}
    >
      <div className="flex items-center gap-2 font-bold">
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
        )}
        <span>{message}</span>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
};
