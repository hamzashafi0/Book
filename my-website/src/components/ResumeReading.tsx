import React, { useEffect, useState } from 'react';
import { getLastReadSection } from '../services/progressService';
import navigationData from '../data/navigation.json';

interface Module {
  moduleId: string;
  title: string;
  icon: string;
  sections: Section[];
}

interface Section {
  sectionId: string;
  title: string;
  path: string;
  isCompleted: boolean;
}

const ResumeReading: React.FC = () => {
  const [lastSection, setLastSection] = useState<Section | null>(null);
  const { modules } = navigationData;

  useEffect(() => {
    const lastSectionId = getLastReadSection();
    if (lastSectionId) {
      // Find the section in the navigation data
      for (const module of modules) {
        const section = module.sections.find(s => s.sectionId === lastSectionId);
        if (section) {
          setLastSection(section);
          break;
        }
      }
    }
  }, []);

  if (!lastSection) {
    return null; // Don't render if no last section found
  }

  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
      <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Continue Reading</h3>
      <p className="text-blue-700 dark:text-blue-300 mb-3">
        You were reading: <span className="font-medium">{lastSection.title}</span>
      </p>
      <a
        href={lastSection.path}
        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        Resume Reading
        <svg
          className="ml-2 w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </a>
    </div>
  );
};

export default ResumeReading;