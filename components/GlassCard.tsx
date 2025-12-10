import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  noPadding = false,
  intensity = 'medium',
  onClick
}) => {
  
  const intensityMap = {
    low: 'bg-white/40 dark:bg-gray-900/40 border-white/20 dark:border-white/5',
    medium: 'bg-white/60 dark:bg-gray-900/60 border-white/30 dark:border-white/10',
    high: 'bg-white/80 dark:bg-gray-900/80 border-white/40 dark:border-white/20'
  };

  return (
    <div
      onClick={onClick}
      className={`
        glass-panel
        ${intensityMap[intensity]}
        border
        shadow-xl shadow-black/5 dark:shadow-black/20
        rounded-2xl
        transition-all duration-300
        ${noPadding ? '' : 'p-6'} 
        ${className}
      `}
    >
      {children}
    </div>
  );
};