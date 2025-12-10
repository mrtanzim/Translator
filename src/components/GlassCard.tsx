import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
  noPadding?: boolean;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  intensity = 'medium',
  noPadding = false,
  onClick
}) => {
  
  const intensityStyles = {
    low: 'bg-white/40 dark:bg-gray-900/40 border-white/20 dark:border-white/5 backdrop-blur-md',
    medium: 'bg-white/60 dark:bg-gray-900/60 border-white/30 dark:border-white/10 backdrop-blur-lg',
    high: 'bg-white/80 dark:bg-gray-900/80 border-white/40 dark:border-white/20 backdrop-blur-xl'
  };

  return (
    <div
      onClick={onClick}
      className={`
        rounded-2xl border shadow-xl shadow-black/5 dark:shadow-black/20
        transition-all duration-300
        ${intensityStyles[intensity]}
        ${noPadding ? '' : 'p-6'} 
        ${className}
      `}
    >
      {children}
    </div>
  );
};
