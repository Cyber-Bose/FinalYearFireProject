'use client';

import React from 'react';
import { cn } from '@/lib/utils';

type StatusType = 'safe' | 'warning' | 'critical';

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: StatusType;
  label: string;
}

export function StatusBadge({ status, label, className, ...props }: StatusBadgeProps) {
  const statusConfig = {
    safe: {
      bg: 'bg-status-safe/10 dark:bg-status-safe/15',
      text: 'text-status-safe',
      border: 'border-status-safe/20 dark:border-status-safe/30',
      indicator: 'bg-status-safe',
      animation: '',
      shadow: 'shadow-[0_0_8px_rgba(16,185,129,0.2)]',
    },
    warning: {
      bg: 'bg-status-warning/10 dark:bg-status-warning/15',
      text: 'text-status-warning',
      border: 'border-status-warning/20 dark:border-status-warning/30',
      indicator: 'bg-status-warning',
      animation: 'animate-pulse',
      shadow: 'shadow-[0_0_8px_rgba(245,158,11,0.25)]',
    },
    critical: {
      bg: 'bg-status-critical/10 dark:bg-status-critical/15',
      text: 'text-status-critical font-bold',
      border: 'border-status-critical/20 dark:border-status-critical/30',
      indicator: 'bg-status-critical animate-pulse',
      animation: 'animate-shake', // Shake keyframes defined in globals.css
      shadow: 'shadow-[0_0_12px_rgba(239,68,68,0.5)]',
    }
  };

  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-full border transition-all duration-500 shrink-0",
        config.bg,
        config.text,
        config.border,
        config.shadow,
        config.animation,
        className
      )}
      {...props}
    >
      <span className="relative flex h-1.5 w-1.5">
        {status === 'critical' && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-status-critical opacity-75 animate-ping" />
        )}
        <span className={cn("relative inline-flex rounded-full h-1.5 w-1.5 transition-all duration-500", config.indicator)} />
      </span>
      {label}
    </span>
  );
}
