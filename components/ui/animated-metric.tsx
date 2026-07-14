'use client';

import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { theme } from '@/lib/theme';

interface AnimatedMetricProps {
  value: number;
  decimals?: number;
  suffix?: string;
}

export function AnimatedMetric({ value, decimals = 0, suffix = '' }: AnimatedMetricProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return;
    }

    const start = displayValue;
    const end = value;
    if (start === end) return;

    const duration = 600; // ms transition duration
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutQuad timing formula
      const easeProgress = progress * (2 - progress);
      const current = start + (end - start) * easeProgress;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, shouldReduceMotion]);

  return (
    <span className={theme.typography.display}>
      {displayValue.toFixed(decimals)}
      {suffix && <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-0.5">{suffix}</span>}
    </span>
  );
}
