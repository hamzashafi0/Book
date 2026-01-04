import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from './ThemeToggle';
import { FaBars, FaTimes, FaSearch } from 'react-icons/fa';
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

const Navbar: React.FC = () => {
  const { theme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Section[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Get navigation data
  const { modules } = navigationData;

  // Toggle mobile menu
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Toggle dropdown
  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);

    if (query.length > 0) {
      // Search through all modules and sections
      const results: Section[] = [];
      modules.forEach(module => {
        module.sections.forEach(section => {
          if (
            section.title.toLowerCase().includes(query) ||
            module.title.toLowerCase().includes(query)
          ) {
            results.push(section);
          }
        });
      });
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isDropdownOpen && !target.closest('.dropdown-container')) {
        setIsDropdownOpen(false);
      }
      if (isSearchOpen && !target.closest('.search-container')) {
        setIsSearchOpen(false);
        setSearchResults([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen, isSearchOpen]);

  return (
    <nav
      className={`navbar sticky top-0 z-50 transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gray-900 text-white border-b border-gray-700'
          : 'bg-white text-gray-800 border-b border-gray-200'
      }`}
    >
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <a
              href="/"
              className="text-xl font-bold hover:opacity-80 transition-opacity"
            >
              Physical AI & Humanoid Robotics
            </a>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Module Dropdown */}
            <div className="relative dropdown-container">
              <button
                onClick={toggleDropdown}
                className="flex items-center space-x-1 px-3 py-2 rounded hover:bg-opacity-10 transition-colors"
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
              >
                <span>Modules</span>
                <svg
                  className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isDropdownOpen && (
                <div className="absolute left-0 mt-2 w-64 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1 max-h-96 overflow-y-auto">
                    {modules.map((module: Module) => (
                      <div key={module.moduleId} className="border-b border-gray-200 dark:border-gray-700 last:border-0">
                        <div className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {module.title}
                        </div>
                        {module.sections.map((section) => (
                          <a
                            key={section.sectionId}
                            href={section.path}
                            className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            {section.title}
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Search Bar */}
            <div className="relative search-container">
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Search"
              >
                <FaSearch />
              </button>

              {isSearchOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 z-50">
                  <div className="p-2">
                    <input
                      type="text"
                      placeholder="Search the book..."
                      value={searchQuery}
                      onChange={handleSearch}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                    {searchResults.length > 0 && (
                      <div className="mt-2 max-h-60 overflow-y-auto">
                        {searchResults.map((section) => (
                          <a
                            key={section.sectionId}
                            href={section.path}
                            className="block px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            onClick={() => {
                              setIsSearchOpen(false);
                              setSearchQuery('');
                              setSearchResults([]);
                            }}
                          >
                            {section.title}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* GitHub Link */}
            <a
              href="https://github.com/facebook/docusaurus"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              GitHub
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-4">
            <ThemeToggle />
            <button
              onClick={toggleMenu}
              className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white focus:outline-none"
              aria-expanded={isMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-col space-y-4">
              {/* Module Dropdown for Mobile */}
              <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                <button
                  onClick={toggleDropdown}
                  className="w-full flex items-center justify-between px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span>Modules</span>
                  <svg
                    className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="mt-2 pl-4">
                    {modules.map((module: Module) => (
                      <div key={module.moduleId} className="mb-3">
                        <div className="font-semibold text-gray-700 dark:text-gray-300 py-1">
                          {module.title}
                        </div>
                        {module.sections.map((section) => (
                          <a
                            key={section.sectionId}
                            href={section.path}
                            className="block px-3 py-1 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-sm"
                          >
                            {section.title}
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Search for Mobile */}
              <div>
                <div className="relative mb-2">
                  <input
                    type="text"
                    placeholder="Search the book..."
                    value={searchQuery}
                    onChange={handleSearch}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                {searchResults.length > 0 && (
                  <div className="max-h-40 overflow-y-auto">
                    {searchResults.map((section) => (
                      <a
                        key={section.sectionId}
                        href={section.path}
                        className="block px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsSearchOpen(false);
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                      >
                        {section.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Additional Mobile Links */}
              <a
                href="https://github.com/facebook/docusaurus"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;