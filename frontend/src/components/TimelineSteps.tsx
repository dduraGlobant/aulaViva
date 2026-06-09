import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface Step {
  label: string;
  description?: string;
  date?: string;
  status: 'done' | 'current' | 'pending';
  action?: React.ReactNode;
}

export function TimelineSteps({ steps }: { steps: Step[] }) {
  return (
    <div className="space-y-0">
      {steps.map((step, i) => (
        <div key={i} className="flex gap-4">
          {/* Line + dot */}
          <div className="flex flex-col items-center">
            <div
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center border-2 flex-none z-10',
                step.status === 'done' && 'bg-amber-500 border-amber-500',
                step.status === 'current' && 'bg-white border-amber-500 ring-4 ring-amber-100',
                step.status === 'pending' && 'bg-white border-stone-200'
              )}
            >
              {step.status === 'done' && <Check className="w-3.5 h-3.5 text-white" />}
              {step.status === 'current' && <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />}
            </div>
            {i < steps.length - 1 && (
              <div className={cn('w-0.5 flex-1 my-1 min-h-[20px]', step.status === 'done' ? 'bg-amber-300' : 'bg-stone-200')} />
            )}
          </div>

          {/* Content */}
          <div className={cn('pb-6', i === steps.length - 1 && 'pb-0', step.status === 'pending' && 'opacity-40')}>
            <div className="flex items-baseline gap-2">
              <span className={cn('font-semibold text-sm', step.status === 'current' ? 'text-stone-900' : 'text-stone-600')}>
                {step.label}
              </span>
              {step.date && <span className="text-xs text-stone-400">{step.date}</span>}
            </div>
            {step.description && <p className="text-sm text-stone-500 mt-0.5">{step.description}</p>}
            {step.action && <div className="mt-2">{step.action}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
