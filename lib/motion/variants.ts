// Unified animation configurations for the command center dashboard theme.
// Keeps all styles tunable in one place and prevents inline duplicates.

export const motionVariants = {
  fadeInUp: {
    hidden: { opacity: 0, y: 12 },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: 'easeOut' as const, delay }
    })
  },
  hoverLift: {
    hover: {
      y: -4,
      scale: 1.01,
      transition: { duration: 0.2, ease: 'easeOut' as const }
    }
  },
  shake: {
    animate: {
      x: [0, -2, 2, -2, 2, 0],
      transition: { duration: 0.45, ease: 'easeInOut' as const }
    }
  },
  bounceBadge: {
    animate: {
      y: [0, -5, 0],
      transition: { duration: 0.5, ease: 'easeOut' as const }
    }
  }
};
