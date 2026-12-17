import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export const PulseLoader = ({ className }) => (
  <div className={cn("flex items-center gap-1", className)}>
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        className="w-2 h-2 rounded-full bg-leaf-green dark:bg-light-green"
        animate={{ y: [0, -6, 0] }}
        transition={{
          duration: 0.6,
          repeat: Infinity,
          delay: i * 0.2,
          ease: "easeInOut"
        }}
      />
    ))}
  </div>
);

export const SpinnerRing = ({ className, size = 'md' }) => {
  const sizes = {
    sm: "w-6 h-6",
    md: "w-12 h-12",
    lg: "w-16 h-16"
  };
  return (
    <div className={cn("relative", sizes[size], className)}>
      <div className="absolute inset-0 rounded-full border-4 border-leaf-green/20"></div>
      <div className="absolute inset-0 rounded-full border-4 border-leaf-green border-t-transparent animate-spin"></div>
    </div>
  );
};

export const ScanLine = ({ className }) => (
  <motion.div
    className={cn("w-full h-1 bg-leaf-green shadow-[0_0_15px_rgba(46,125,50,0.8)] z-50", className)}
    animate={{ top: ['0%', '100%', '0%'] }}
    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
  />
);
