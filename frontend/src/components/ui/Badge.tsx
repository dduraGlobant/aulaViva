import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'amber';
  className?: string;
}

export const Badge = ({ children, variant = 'default', className }: BadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
      {
        'bg-stone-100 text-stone-600': variant === 'default',
        'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200': variant === 'success',
        'bg-amber-50 text-amber-700 ring-1 ring-amber-200': variant === 'warning',
        'bg-red-50 text-red-700 ring-1 ring-red-200': variant === 'error',
        'bg-blue-50 text-blue-700 ring-1 ring-blue-200': variant === 'info',
        'bg-amber-500 text-white': variant === 'amber',
      },
      className
    )}
  >
    {children}
  </span>
);

export const StatusDot = ({ status }: { status: 'free' | 'busy' | 'soon' }) => (
  <span
    className={cn('inline-block w-2 h-2 rounded-full', {
      'bg-emerald-500': status === 'free',
      'bg-red-500': status === 'busy',
      'bg-amber-500': status === 'soon',
    })}
  />
);
