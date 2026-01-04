import React, { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';
import { FaBars, FaTimes, FaCheck, FaChevronDown, FaChevronUp } from 'react-icons/fa';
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

const Sidebar: React.FC = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const { getSectionProgress } = useProgress();
  const { modules } = navigationData;

  // Toggle mobile sidebar
  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  // Toggle module expansion
  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  // Initialize expanded state for first module
  useEffect(() => {
    if (modules.length > 0) {
      setExpandedModules({ [modules[0].moduleId]: true });
    }
  }, []);

  // Check if a section is completed
  const isSectionCompleted = (sectionId: string) => {
    const progress = getSectionProgress(sectionId);
    return progress?.completed || false;
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={toggleMobileSidebar}
        className="md:hidden fixed top-20 right-4 z-40 p-2 rounded-full bg-blue-600 text-white shadow-lg"
        aria-label="Toggle navigation sidebar"
      >
        {isMobileOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
      </button>

      {/* Sidebar backdrop for mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-50 md:hidden"
          onClick={toggleMobileSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 right-0 z-40 h-[calc(100vh-4rem)] w-80 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 ease-in-out md:translate-x-0 md:sticky md:top-16 md:z-0 md:mr-0
          ${isMobileOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="h-full overflow-y-auto p-4">
          <div className="mb-6 md:hidden">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Navigation</h2>
          </div>

          <nav>
            <ul className="space-y-2">
              {modules.map((module: Module) => (
                <li key={module.moduleId} className="border-b border-gray-200 dark:border-gray-700 pb-3 last:border-0 last:pb-0">
                  <button
                    onClick={() => toggleModule(module.moduleId)}
                    className="w-full flex items-center justify-between p-2 text-left rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    aria-expanded={expandedModules[module.moduleId]}
                  >
                    <div className="flex items-center">
                      <span className="mr-2">{module.title}</span>
                      {module.sections.every(section => isSectionCompleted(section.sectionId)) && (
                        <FaCheck className="text-green-500 ml-1" size={12} />
                      )}
                    </div>
                    {expandedModules[module.moduleId] ? (
                      <FaChevronUp className="text-gray-500" />
                    ) : (
                      <FaChevronDown className="text-gray-500" />
                    )}
                  </button>

                  {expandedModules[module.moduleId] && (
                    <ul className="ml-4 mt-2 space-y-1">
                      {module.sections.map((section) => (
                        <li key={section.sectionId}>
                          <a
                            href={section.path}
                            className={`block px-3 py-2 rounded transition-colors ${
                              isSectionCompleted(section.sectionId)
                                ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                          >
                            <div className="flex items-center">
                              <span className="mr-2">{section.title}</span>
                              {isSectionCompleted(section.sectionId) && (
                                <FaCheck className="text-green-500" size={12} />
                              )}
                            </div>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      {/* Overlay class for body when sidebar is open on mobile */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-30 md:hidden" onClick={toggleMobileSidebar} />
      )}
    </>
  );
};

export default Sidebar;