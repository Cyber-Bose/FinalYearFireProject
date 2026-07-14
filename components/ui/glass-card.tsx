'use client';

import React from 'react';
import { motion, useReducedMotion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { motionVariants } from '@/lib/motion/variants';

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  hoverEffect?: boolean;
}

export function GlassCard({ 
  children, 
  className, 
  delay = 0, 
  hoverEffect = false, 
  ...props 
}: GlassCardProps) {
  const shouldReduceMotion = useReducedMotion();
  
  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: shouldReduceMotion ? 0 : 12 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.35,
        ease: 'easeOut' as const,
        delay: delay
      }
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      whileHover={hoverEffect && !shouldReduceMotion ? (motionVariants.hoverLift.hover as any) : undefined}
      variants={cardVariants}
      className={cn(
        "glass-panel rounded-2xl p-5 text-slate-800 dark:text-slate-100 transition-all duration-300",
        hoverEffect ? "hover:shadow-2xl hover:border-slate-700/30" : "",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
