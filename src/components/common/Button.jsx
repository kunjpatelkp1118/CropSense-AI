import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className,
  disabled,
  ...props
}) => {
  const baseClass = "relative inline-flex items-center justify-center font-medium rounded-xl transition-all duration-300 overflow-hidden outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-leaf-green hover:bg-light-green text-white shadow-lg hover:shadow-leaf-green/50 focus:ring-leaf-green",
    secondary: "bg-white dark:bg-dark-card text-leaf-green dark:text-light-green border-2 border-leaf-green/20 hover:border-leaf-green/50 shadow-md hover:shadow-lg focus:ring-leaf-green",
    ghost: "text-gray-600 dark:text-gray-300 hover:bg-leaf-green/10 hover:text-leaf-green focus:ring-leaf-green",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-lg hover:shadow-red-500/50 focus:ring-red-500"
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      className={cn(baseClass, variants[variant], sizes[size], className)}
      disabled={isLoading || disabled}
      {...props}
    >
      {/* Ripple/Gradient Effect */}
      <div className="absolute inset-0 bg-white/20 opacity-0 hover:opacity-100 transition-opacity" />
      
      {isLoading ? (
        <span className="flex items-center gap-2">
          <Loader2 className="animate-spin w-5 h-5" />
          {typeof children === 'string' && children.includes('ing') ? children : 'Processing...'}
        </span>
      ) : (
        <span className="relative z-10 flex items-center gap-2">{children}</span>
      )}
    </motion.button>
  );
};
