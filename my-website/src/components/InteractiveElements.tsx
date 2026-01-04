import React from 'react';

interface InteractiveButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export const InteractiveButton: React.FC<InteractiveButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button'
}) => {
  // Define variant classes
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-600 hover:bg-gray-700 text-white',
    outline: 'border border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20',
    ghost: 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
  };

  // Define size classes
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  const disabledClass = disabled
    ? 'opacity-50 cursor-not-allowed'
    : 'transform hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${disabledClass}
        rounded-lg
        font-medium
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        transition-colors duration-200
        ${className}
      `}
    >
      {children}
    </button>
  );
};

interface InteractiveCardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  hoverEffect?: boolean;
}

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  children,
  onClick,
  className = '',
  hoverEffect = true
}) => {
  const hoverClass = hoverEffect
    ? 'hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer'
    : '';

  return (
    <div
      onClick={onClick}
      className={`
        bg-white dark:bg-gray-800
        rounded-xl
        border border-gray-200 dark:border-gray-700
        ${hoverClass}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

interface InteractiveToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export const InteractiveToggle: React.FC<InteractiveToggleProps> = ({
  checked,
  onChange,
  label,
  disabled = false
}) => {
  const toggleClasses = `
    relative inline-flex h-6 w-11 items-center rounded-full
    transition-colors duration-200 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    ${checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
  `;

  const thumbClasses = `
    inline-block h-4 w-4 transform rounded-full bg-white shadow-lg
    transition-transform duration-200 ease-in-out
    ${checked ? 'translate-x-6' : 'translate-x-1'}
  `;

  return (
    <div className="flex items-center">
      {label && (
        <span className="mr-3 text-sm text-gray-700 dark:text-gray-300">
          {label}
        </span>
      )}
      <button
        type="button"
        className={toggleClasses}
        onClick={() => !disabled && onChange(!checked)}
        role="switch"
        aria-checked={checked}
        disabled={disabled}
      >
        <span className={thumbClasses} />
      </button>
    </div>
  );
};

export default { InteractiveButton, InteractiveCard, InteractiveToggle };