import React, { useState, useRef, useEffect } from 'react';
import ResponsiveImage from './ResponsiveImage';

interface ResponsiveDiagramProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  format?: 'svg' | 'png' | 'jpg' | 'webp';
}

const ResponsiveDiagram: React.FC<ResponsiveDiagramProps> = ({
  src,
  alt,
  caption,
  className = '',
  width,
  height,
  format = 'png'
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [optimizedSrc, setOptimizedSrc] = useState(src);
  const imgRef = useRef<HTMLImageElement>(null);

  // Optimize image source based on format and screen size
  useEffect(() => {
    // For demonstration, we'll use the same source
    // In a real implementation, you might want to serve different sizes
    // based on screen size or device capabilities
    setOptimizedSrc(src);
  }, [src]);

  // Handle loading state
  const handleLoad = () => {
    setIsLoading(false);
  };

  // Handle error state
  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="w-full max-w-full overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
        {hasError ? (
          <div className="flex items-center justify-center bg-gray-100 dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg w-full h-64">
            <div className="text-center p-4">
              <p className="text-gray-500 dark:text-gray-400">Diagram failed to load</p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">{alt}</p>
            </div>
          </div>
        ) : (
          <ResponsiveImage
            src={optimizedSrc}
            alt={alt}
            width={width}
            height={height}
            caption={caption}
          />
        )}
      </div>

      {hasError && (
        <div className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center italic">
          Note: Diagram could not be loaded. {alt}
        </div>
      )}
    </div>
  );
};

export default ResponsiveDiagram;