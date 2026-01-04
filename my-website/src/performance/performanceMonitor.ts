// Performance monitoring utilities

/**
 * Measure and log performance metrics
 */
export const measurePerformance = (name: string, callback: () => any) => {
  const start = performance.now();
  const result = callback();
  const end = performance.now();

  console.log(`${name}: ${end - start} milliseconds`);

  return result;
};

/**
 * Get current performance metrics
 */
export const getPerformanceMetrics = () => {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  const paint = performance.getEntriesByType('paint');

  const metrics = {
    // Navigation timing
    dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
    tcpConnection: navigation.connectEnd - navigation.connectStart,
    requestTime: navigation.responseEnd - navigation.requestStart,
    loadComplete: navigation.loadEventEnd - navigation.loadEventStart,

    // Paint timing
    firstPaint: paint.find(entry => entry.name === 'first-paint')?.startTime || 0,
    firstContentfulPaint: paint.find(entry => entry.name === 'first-contentful-paint')?.startTime || 0,

    // Other metrics
    domContentLoaded: navigation.domContentLoadedEventEnd - navigation.navigationStart,
    pageLoadTime: navigation.loadEventEnd - navigation.navigationStart,
  };

  return metrics;
};

/**
 * Check if performance metrics meet standards
 */
export const checkPerformanceStandards = () => {
  const metrics = getPerformanceMetrics();

  return {
    isFast: metrics.pageLoadTime < 3000, // Under 3 seconds
    hasGoodFCP: metrics.firstContentfulPaint < 1800, // Under 1.8 seconds
    isOptimized: metrics.dnsLookup < 100 && metrics.tcpConnection < 200,
    meetsStandards: metrics.pageLoadTime < 3000 && metrics.firstContentfulPaint < 1800
  };
};

/**
 * Report performance to analytics
 */
export const reportPerformance = () => {
  if ('sendBeacon' in navigator) {
    const metrics = getPerformanceMetrics();
    const data = JSON.stringify({
      timestamp: Date.now(),
      url: window.location.href,
      metrics
    });

    navigator.sendBeacon('/api/performance', data);
  }
};

/**
 * Optimize images dynamically
 */
export const optimizeImage = (img: HTMLImageElement) => {
  // Check if the image is in viewport
  const rect = img.getBoundingClientRect();
  const inViewport = (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );

  if (inViewport) {
    // Preload the image if it's in viewport
    if (img.loading === 'lazy') {
      img.loading = 'eager';
    }
  }
};

/**
 * Debounced function for performance
 */
export const debounce = <T extends (...args: any[]) => any>(func: T, wait: number) => {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>): void {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle function for performance
 */
export const throttle = <T extends (...args: any[]) => any>(func: T, limit: number) => {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>): void {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Initialize performance monitoring when DOM is loaded
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    // Report performance after the page has fully loaded
    setTimeout(() => {
      reportPerformance();
    }, 0);
  });
}