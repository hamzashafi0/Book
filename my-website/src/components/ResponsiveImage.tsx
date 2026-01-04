import React, { useState, useRef, useEffect } from 'react';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  caption?: string;
  loading?: 'eager' | 'lazy';
}

const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  className = '',
  width,
  height,
  caption,
  loading = 'lazy'
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Handle image loading
  const handleLoad = () => {
    setIsLoading(false);
  };

  // Handle image error
  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  // Apply responsive styles
  const responsiveClass = 'max-w-full h-auto';

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative w-full">
        {isLoading && !hasError && (
          <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-lg w-full" style={{ paddingTop: '56.25%' }}>
            {/* Aspect ratio placeholder */}
          </div>
        )}

        {hasError ? (
          <div className="flex items-center justify-center bg-gray-100 dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg w-full h-64">
            <span className="text-gray-500 dark:text-gray-400">Image failed to load</span>
          </div>
        ) : (
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={loading}
            onLoad={handleLoad}
            onError={handleError}
            className={`${responsiveClass} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300 rounded-lg border border-gray-200 dark:border-gray-700`}
          />
        )}
      </div>

      {caption && (
        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 text-center italic">
          {caption}
        </div>
      )}
    </div>
  );
};

export default ResponsiveImage;