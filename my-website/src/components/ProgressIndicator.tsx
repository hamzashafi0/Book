import React from 'react';
import { useProgress } from '../context/ProgressContext';

interface ProgressIndicatorProps {
  className?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  className = '',
  showPercentage = true,
  size = 'md'
}) => {
  const { getOverallProgress } = useProgress();
  const progress = getOverallProgress();

  // Determine height based on size
  const heightClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  // Determine width based on progress
  const widthStyle = { width: `${progress}%` };

  return (
    <div className={`w-full ${className}`}>
      <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden ${heightClasses[size]}`}>
        <div
          className={`h-full bg-blue-600 transition-all duration-500 ease-out`}
          style={widthStyle}
        />
      </div>
      {showPercentage && (
        <div className="mt-1 text-xs text-gray-600 dark:text-gray-400 text-center">
          {progress}% Complete
        </div>
      )}
    </div>
  );
};

export default ProgressIndicator;