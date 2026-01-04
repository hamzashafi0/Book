// Theme service for managing theme preferences and persistence

// Define available themes
type ThemeType = 'light' | 'dark';

/**
 * Get the saved theme from localStorage
 * @returns The saved theme or null if not found
 */
export const getSavedTheme = (): ThemeType | null => {
  const savedTheme = localStorage.getItem('theme') as ThemeType | null;
  return savedTheme;
};

/**
 * Save the theme to localStorage
 * @param theme - The theme to save
 */
export const saveTheme = (theme: ThemeType): void => {
  localStorage.setItem('theme', theme);
};

/**
 * Get the system theme preference
 * @returns The system theme preference ('light' or 'dark')
 */
export const getSystemTheme = (): ThemeType => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

/**
 * Apply theme to the document element
 * @param theme - The theme to apply
 */
export const applyTheme = (theme: ThemeType): void => {
  document.documentElement.setAttribute('data-theme', theme);
};

/**
 * Initialize theme based on saved preference or system preference
 * @returns The initial theme to use
 */
export const initializeTheme = (): ThemeType => {
  const savedTheme = getSavedTheme();
  if (savedTheme) {
    return savedTheme;
  }
  return getSystemTheme();
};

/**
 * Toggle between light and dark themes
 * @param currentTheme - The current theme
 * @returns The toggled theme
 */
export const toggleTheme = (currentTheme: ThemeType): ThemeType => {
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  saveTheme(newTheme);
  applyTheme(newTheme);
  return newTheme;
};

/**
 * Set a specific theme
 * @param theme - The theme to set
 */
export const setTheme = (theme: ThemeType): void => {
  saveTheme(theme);
  applyTheme(theme);
};