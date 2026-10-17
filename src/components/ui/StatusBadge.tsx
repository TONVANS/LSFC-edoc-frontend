import React from 'react';
import { cn } from '@/lib/utils';

export type BadgeStatus = 'danger' | 'warning' | 'success';

interface StatusBadgeProps {
  status: BadgeStatus;
  children: React.ReactNode;
  className?: string;
}

export default function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const styles = {
    danger: 'bg-status-danger-bg text-status-danger-fg border-status-danger-border',
    warning: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
    success: 'bg-status-success-bg text-status-success-fg border-status-success-border',
  };

  return (
    <span
      className={cn(
        'px-3 py-1 rounded-md text-xs font-medium border inline-flex items-center',
        styles[status],
        className
      )}
    >
      {children}
    </span>
  );
}
