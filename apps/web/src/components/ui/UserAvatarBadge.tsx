import React from 'react';
import { getUserInitials } from '../../utils/formatters';

interface UserAvatarBadgeProps {
  employeeId?: string | null;
  employeeName?: string | null;
  className?: string;
}

export const UserAvatarBadge: React.FC<UserAvatarBadgeProps> = ({
  employeeId = null,
  employeeName = null,
  className = '',
}) => {
  const labelTarget = employeeName || employeeId;
  const displayName =
    employeeName && employeeId && employeeName !== employeeId
      ? `${employeeName} (${employeeId})`
      : labelTarget || 'Workspace User';
  const initials = getUserInitials(labelTarget);

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold overflow-hidden shadow-sm border border-red-500/40 shrink-0">
        <span className="bg-gradient-to-tr from-red-600 to-amber-500 w-full h-full flex items-center justify-center text-[11px] font-black text-white">
          {initials}
        </span>
      </div>
      <span className="text-xs font-bold text-slate-200 truncate">{displayName}</span>
    </div>
  );
};
