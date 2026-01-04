import React from 'react';
import { useProgress } from '../context/ProgressContext';
import { FaCheck, FaChevronRight } from 'react-icons/fa';

interface NavigationItemProps {
  title: string;
  path: string;
  sectionId: string;
  isCompleted?: boolean;
  icon?: string;
  onClick?: () => void;
}

const NavigationItem: React.FC<NavigationItemProps> = ({
  title,
  path,
  sectionId,
  isCompleted = false,
  icon,
  onClick
}) => {
  const { getSectionProgress } = useProgress();

  // Get actual completion status from progress context
  const progress = getSectionProgress(sectionId);
  const actualIsCompleted = progress?.completed || isCompleted;

  return (
    <a
      href={path}
      onClick={onClick}
      className={`flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
        actualIsCompleted
          ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
          : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200'
      }`}
    >
      <div className="flex items-center">
        {icon && <span className="mr-3">{icon}</span>}
        <span className="font-medium">{title}</span>
      </div>
      <div className="flex items-center">
        {actualIsCompleted && <FaCheck className="text-green-500 mr-2" />}
        <FaChevronRight className="text-gray-400 text-xs" />
      </div>
    </a>
  );
};

export default NavigationItem;