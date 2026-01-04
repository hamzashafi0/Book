// Progress service for managing reading progress and tracking

// Define the structure for section progress
export interface SectionProgress {
  sectionId: string;
  readPosition: number; // 0-100 percentage
  completed: boolean;
  lastAccessed: string; // ISO string timestamp
  timeSpent: number; // in seconds
}

// Define the structure for overall progress
export interface ProgressData {
  progressId: string;
  userId: string;
  sectionsProgress: SectionProgress[];
  overallProgress: number;
  lastReadSection: string | null;
}

/**
 * Get saved progress from localStorage
 * @returns The saved progress data or null if not found
 */
export const getSavedProgress = (): ProgressData | null => {
  const savedProgress = localStorage.getItem('book-progress');
  if (!savedProgress) {
    return null;
  }

  try {
    return JSON.parse(savedProgress);
  } catch (error) {
    console.error('Error parsing saved progress:', error);
    return null;
  }
};

/**
 * Save progress to localStorage
 * @param progress - The progress data to save
 */
export const saveProgress = (progress: ProgressData): void => {
  try {
    localStorage.setItem('book-progress', JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving progress:', error);
  }
};

/**
 * Update progress for a specific section
 * @param sectionId - The ID of the section
 * @param position - The read position (0-100)
 * @param completed - Whether the section is completed
 * @returns Updated progress data
 */
export const updateSectionProgress = (
  sectionId: string,
  position: number,
  completed: boolean = false
): ProgressData => {
  const currentProgress = getSavedProgress() || createDefaultProgress();

  const existingSectionIndex = currentProgress.sectionsProgress.findIndex(
    section => section.sectionId === sectionId
  );

  let updatedSections: SectionProgress[];
  if (existingSectionIndex >= 0) {
    // Update existing section progress
    updatedSections = [...currentProgress.sectionsProgress];
    updatedSections[existingSectionIndex] = {
      ...updatedSections[existingSectionIndex],
      readPosition: Math.min(100, Math.max(0, position)), // Clamp between 0-100
      completed: completed || updatedSections[existingSectionIndex].completed,
      lastAccessed: new Date().toISOString(),
    };
  } else {
    // Add new section progress
    updatedSections = [
      ...currentProgress.sectionsProgress,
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

  const updatedProgress: ProgressData = {
    ...currentProgress,
    sectionsProgress: updatedSections,
    overallProgress,
  };

  saveProgress(updatedProgress);
  return updatedProgress;
};

/**
 * Mark a section as complete
 * @param sectionId - The ID of the section to mark as complete
 * @returns Updated progress data
 */
export const markSectionComplete = (sectionId: string): ProgressData => {
  const currentProgress = getSavedProgress() || createDefaultProgress();

  const existingSectionIndex = currentProgress.sectionsProgress.findIndex(
    section => section.sectionId === sectionId
  );

  let updatedSections: SectionProgress[];
  if (existingSectionIndex >= 0) {
    updatedSections = [...currentProgress.sectionsProgress];
    updatedSections[existingSectionIndex] = {
      ...updatedSections[existingSectionIndex],
      completed: true,
      lastAccessed: new Date().toISOString(),
    };
  } else {
    updatedSections = [
      ...currentProgress.sectionsProgress,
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

  const updatedProgress: ProgressData = {
    ...currentProgress,
    sectionsProgress: updatedSections,
    overallProgress,
  };

  saveProgress(updatedProgress);
  return updatedProgress;
};

/**
 * Get progress for a specific section
 * @param sectionId - The ID of the section
 * @returns Section progress data or undefined if not found
 */
export const getSectionProgress = (sectionId: string): SectionProgress | undefined => {
  const currentProgress = getSavedProgress();
  if (!currentProgress) {
    return undefined;
  }

  return currentProgress.sectionsProgress.find(section => section.sectionId === sectionId);
};

/**
 * Get overall progress percentage
 * @returns Overall progress percentage (0-100)
 */
export const getOverallProgress = (): number => {
  const currentProgress = getSavedProgress();
  if (!currentProgress) {
    return 0;
  }

  return currentProgress.overallProgress;
};

/**
 * Set the last read section
 * @param sectionId - The ID of the last read section
 * @returns Updated progress data
 */
export const setLastReadSection = (sectionId: string): ProgressData => {
  const currentProgress = getSavedProgress() || createDefaultProgress();

  const updatedProgress: ProgressData = {
    ...currentProgress,
    lastReadSection: sectionId,
  };

  saveProgress(updatedProgress);
  return updatedProgress;
};

/**
 * Get the last read section
 * @returns The ID of the last read section or null
 */
export const getLastReadSection = (): string | null => {
  const currentProgress = getSavedProgress();
  return currentProgress?.lastReadSection || null;
};

/**
 * Create default progress data
 * @returns Default progress data structure
 */
export const createDefaultProgress = (): ProgressData => {
  return {
    progressId: `progress-${Date.now()}`,
    userId: `user-${Date.now()}`,
    sectionsProgress: [],
    overallProgress: 0,
    lastReadSection: null,
  };
};

/**
 * Reset all progress data
 */
export const resetProgress = (): void => {
  localStorage.removeItem('book-progress');
};

/**
 * Initialize progress tracking
 */
export const initializeProgress = (): ProgressData => {
  const savedProgress = getSavedProgress();
  if (savedProgress) {
    return savedProgress;
  }

  const defaultProgress = createDefaultProgress();
  saveProgress(defaultProgress);
  return defaultProgress;
};