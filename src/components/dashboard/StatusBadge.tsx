import { StatusType } from '@/types/dashboard';

const cls: Record<StatusType, string> = {
  success: 'bg-status-success-bg text-status-success-fg border-status-success-border',
  warning: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
  danger:  'bg-status-danger-bg text-status-danger-fg border-status-danger-border',
};

export default function StatusBadge({
  status,
  children,
}: {
  status: StatusType;
  children: React.ReactNode;
}) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-[6px] text-[11px] font-semibold border tracking-wide whitespace-nowrap ${cls[status]}`}>
      {children}
    </span>
  );
}