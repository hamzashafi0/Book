import React, { ReactNode } from 'react';
import clsx from 'clsx';

interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: 'sm' | 'md' | 'lg' | 'none';
  centered?: boolean;
}

const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  className = '',
  maxWidth = '2xl',
  padding = 'md',
  centered = true,
}) => {
  // Map size options to CSS classes
  const maxWidthClasses = {
    sm: 'max-w-screen-sm',
    md: 'max-w-screen-md',
    lg: 'max-w-screen-lg',
    xl: 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full',
  };

  const paddingClasses = {
    none: 'px-0',
    sm: 'px-4 sm:px-6', // 16px mobile, 24px desktop
    md: 'px-6 sm:px-8', // 24px mobile, 32px desktop
    lg: 'px-8 sm:px-12', // 32px mobile, 48px desktop
  };

  const alignmentClass = centered ? 'mx-auto' : '';

  const containerClasses = clsx(
    'w-full',
    maxWidthClasses[maxWidth],
    paddingClasses[padding],
    alignmentClass,
    className
  );

  return <div className={containerClasses}>{children}</div>;
};

export default ResponsiveContainer;