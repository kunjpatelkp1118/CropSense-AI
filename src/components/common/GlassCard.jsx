import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export const GlassCard = ({ children, className, hover = true, ...props }) => {
  return (
    <motion.div
      className={cn(
        "glass-panel premium-shadow overflow-hidden",
        hover && "transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};
