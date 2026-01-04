import React, { createContext, useContext, useEffect, useState } from 'react';

// Define the structure for section progress
interface SectionProgress {
  sectionId: string;
  readPosition: number; // 0-100 percentage
  completed: boolean;
  lastAccessed: string; // ISO string timestamp
  timeSpent: number; // in seconds
}

// Define the structure for overall progress
interface ProgressData {
  progressId: string;
  userId: string;
  sectionsProgress: SectionProgress[];
  overallProgress: number;
  lastReadSection: string | null;
}

// Define the context type
interface ProgressContextType {
  progress: ProgressData;
  updateProgress: (sectionId: string, position: number, completed?: boolean) => void;
  markSectionComplete: (sectionId: string) => void;
  getSectionProgress: (sectionId: string) => SectionProgress | undefined;
  getOverallProgress: () => number;
  setLastReadSection: (sectionId: string) => void;
}

// Create the context with default values
const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

// Progress provider component
export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize with default progress data
  const [progress, setProgress] = useState<ProgressData>({
    progressId: 'default-progress',
    userId: 'anonymous-user',
    sectionsProgress: [],
    overallProgress: 0,
    lastReadSection: null,
  });

  // Load progress from localStorage on initial render
  useEffect(() => {
    const savedProgress = localStorage.getItem('book-progress');
    if (savedProgress) {
      try {
        const parsedProgress = JSON.parse(savedProgress);
        setProgress(parsedProgress);
      } catch (error) {
        console.error('Error parsing saved progress:', error);
      }
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('book-progress', JSON.stringify(progress));
  }, [progress]);

  // Update progress for a specific section
  const updateProgress = (sectionId: string, position: number, completed: boolean = false) => {
    setProgress(prev => {
      const existingSectionIndex = prev.sectionsProgress.findIndex(
        section => section.sectionId === sectionId
      );

      let updatedSections: SectionProgress[];
      if (existingSectionIndex >= 0) {
        // Update existing section progress
        updatedSections = [...prev.sectionsProgress];
        updatedSections[existingSectionIndex] = {
          ...updatedSections[existingSectionIndex],
          readPosition: Math.min(100, Math.max(0, position)), // Clamp between 0-100
          completed: completed || updatedSections[existingSectionIndex].completed,
          lastAccessed: new Date().toISOString(),
        };
      } else {
        // Add new section progress
        updatedSections = [
          ...prev.sectionsProgress,
          {
            sectionId,
            readPosition: Math.min(100, Math.max(0, position)),
            completed,
            lastAccessed: new Date().toISOString(),
            timeSpent: 0,
          },
        ];
      }

      // Calculate overall progress
      const totalSections = updatedSections.length;
      const completedSections = updatedSections.filter(section => section.completed).length;
      const overallProgress = totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0;

      return {
        ...prev,
        sectionsProgress: updatedSections,
        overallProgress,
      };
    });
  };

  // Mark a section as complete
  const markSectionComplete = (sectionId: string) => {
    setProgress(prev => {
      const existingSectionIndex = prev.sectionsProgress.findIndex(
        section => section.sectionId === sectionId
      );

      let updatedSections: SectionProgress[];
      if (existingSectionIndex >= 0) {
        updatedSections = [...prev.sectionsProgress];
        updatedSections[existingSectionIndex] = {
          ...updatedSections[existingSectionIndex],
          completed: true,
          lastAccessed: new Date().toISOString(),
        };
      } else {
        updatedSections = [
          ...prev.sectionsProgress,
          {
            sectionId,
            readPosition: 100,
            completed: true,
            lastAccessed: new Date().toISOString(),
            timeSpent: 0,
          },
        ];
      }

      // Calculate overall progress
      const totalSections = updatedSections.length;
      const completedSections = updatedSections.filter(section => section.completed).length;
      const overallProgress = totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0;

      return {
        ...prev,
        sectionsProgress: updatedSections,
        overallProgress,
      };
    });
  };

  // Get progress for a specific section
  const getSectionProgress = (sectionId: string) => {
    return progress.sectionsProgress.find(section => section.sectionId === sectionId);
  };

  // Get overall progress percentage
  const getOverallProgress = () => {
    return progress.overallProgress;
  };

  // Set the last read section
  const setLastReadSection = (sectionId: string) => {
    setProgress(prev => ({
      ...prev,
      lastReadSection: sectionId,
    }));
  };

  const contextValue: ProgressContextType = {
    progress,
    updateProgress,
    markSectionComplete,
    getSectionProgress,
    getOverallProgress,
    setLastReadSection,
  };

  return (
    <ProgressContext.Provider value={contextValue}>
      {children}
    </ProgressContext.Provider>
  );
};

// Custom hook to use the progress context
export const useProgress = (): ProgressContextType => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};

export default ProgressContext;