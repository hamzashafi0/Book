import { useEffect, useRef } from 'react';
import { useProgress } from '../context/ProgressContext';

interface UseProgressTrackingProps {
  sectionId: string;
  threshold?: number; // Percentage threshold to mark as read (default: 80%)
  onSectionComplete?: () => void;
}

export const useProgressTracking = ({
  sectionId,
  threshold = 80,
  onSectionComplete
}: UseProgressTrackingProps) => {
  const { updateProgress, markSectionComplete, setLastReadSection } = useProgress();
  const observerRef = useRef<IntersectionObserver | null>(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    const element = document.getElementById(sectionId) || document.body;

    // Set up Intersection Observer to track scroll progress
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        // Calculate progress based on how much of the element is visible
        const rect = entry.boundingClientRect;
        const height = window.innerHeight;
        const visibleRatio = (height - rect.top) / rect.height;
        const progress = Math.min(100, Math.max(0, Math.round(visibleRatio * 100)));

        // Update progress
        updateProgress(sectionId, progress);

        // Mark as last read section
        setLastReadSection(sectionId);

        // Check if threshold is reached and section hasn't been completed yet
        if (progress >= threshold && !hasCompletedRef.current) {
          markSectionComplete(sectionId);
          hasCompletedRef.current = true;

          if (onSectionComplete) {
            onSectionComplete();
          }
        }
      },
      {
        threshold: Array.from({ length: 101 }, (_, i) => i / 100), // Every 1%
        rootMargin: '0px 0px -70% 0px', // Trigger when 30% of element is visible from bottom
      }
    );

    if (element) {
      observerRef.current.observe(element);
    }

    // Clean up observer on unmount
    return () => {
      if (observerRef.current && element) {
        observerRef.current.unobserve(element);
      }
    };
  }, [sectionId, threshold, onSectionComplete, updateProgress, markSectionComplete, setLastReadSection]);

  // Function to manually mark section as complete
  const markComplete = () => {
    markSectionComplete(sectionId);
    hasCompletedRef.current = true;

    if (onSectionComplete) {
      onSectionComplete();
    }
  };

  // Function to update progress manually
  const updateCurrentProgress = (progress: number) => {
    updateProgress(sectionId, progress);
    setLastReadSection(sectionId);
  };

  return {
    markComplete,
    updateCurrentProgress,
  };
};