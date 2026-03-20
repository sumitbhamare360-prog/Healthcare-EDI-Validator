"use client";

import { cn } from '@/lib/utils';

interface Step {
  id: string;
  label: string;
  status: 'pending' | 'current' | 'complete';
}

interface Props {
  steps: Step[];
  className?: string;
}

export default function StepIndicator({ steps, className = '' }: Props) {
  return (
    <div className={cn("relative mx-auto w-full max-w-md", className)}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-col items-center relative z-10">
            {/* Step Circle */}
            <div
              className={cn(
                "relative h-12 w-12 rounded-2xl border-4 flex items-center justify-center text-sm font-bold transition-all duration-500",
                step.status === 'complete' && 'bg-success text-surface border-success shadow-lg shadow-success/25',
                step.status === 'current' && 'bg-primary text-surface border-primary shadow-lg shadow-primary/25 pulse-glow',
                step.status === 'pending' && 'bg-surface text-muted border-border/50',
              )}
            >
              {step.status === 'complete' ? 'OK' : step.status === 'current' ? '...' : index + 1}
            </div>
            {/* Step Label */}
            <span className="mt-2 text-xs font-medium text-muted capitalize tracking-wide">{step.label}</span>
          </div>
        ))}
      </div>

      {/* Connecting Lines */}
      <div className="absolute top-6 left-12 right-12 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent">
        <div
          className="absolute inset-0 h-full bg-gradient-to-r from-primary/30 via-success/30 to-transparent"
          style={{ width: `${Math.max(0, ((steps.filter(s => s.status === 'complete').length / steps.length) * 100))}%` }}
        />
      </div>
    </div>
  );
}

