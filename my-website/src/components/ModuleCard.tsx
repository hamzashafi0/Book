import React from 'react';
import { FaCheck, FaLock, FaBook, FaCode, FaRobot, FaMicrochip, FaEye } from 'react-icons/fa';
import { InteractiveCard } from './InteractiveElements';

interface ModuleCardProps {
  title: string;
  description?: string;
  icon?: string;
  completed?: boolean;
  locked?: boolean;
  onClick?: () => void;
  className?: string;
}

const iconMap: Record<string, React.ReactNode> = {
  FaBrain: <FaBook className="text-blue-500" />,
  SiRobotframework: <FaRobot className="text-green-500" />,
  FaGlobe: <FaGlobe className="text-purple-500" />,
  SiNvidia: <FaMicrochip className="text-red-500" />,
  FaEye: <FaEye className="text-yellow-500" />,
  FaMicrochip: <FaMicrochip className="text-orange-500" />,
  default: <FaBook className="text-gray-500" />,
};

const ModuleCard: React.FC<ModuleCardProps> = ({
  title,
  description = '',
  icon,
  completed = false,
  locked = false,
  onClick,
  className = ''
}) => {
  const selectedIcon = icon ? iconMap[icon] || iconMap.default : iconMap.default;

  return (
    <InteractiveCard
      onClick={locked ? undefined : onClick}
      className={`overflow-hidden ${className}`}
      hoverEffect={!locked}
    >
      <div className={`p-5 ${locked ? 'opacity-60' : ''}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="text-xl mr-3 mt-1">
              {locked ? <FaLock className="text-gray-400" /> : selectedIcon}
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800 dark:text-white mb-1">{title}</h3>
              {description && (
                <p className="text-gray-600 dark:text-gray-300 text-sm">{description}</p>
              )}
            </div>
          </div>
          {completed && (
            <div className="bg-green-100 dark:bg-green-900/30 rounded-full p-2">
              <FaCheck className="text-green-500" />
            </div>
          )}
        </div>
      </div>
    </InteractiveCard>
  );
};

export default ModuleCard;