/**
 * Theme toggle dropdown component
 * Shows dropdown menu with all theme options
 */
import { useState, useEffect, useRef } from 'react';
import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { useTheme, type Theme } from '../hooks/useTheme';

const themeConfig: Record<Theme, { icon: React.ReactNode; label: string }> = {
  light: {
    icon: <Sun size={18} />,
    label: 'Light',
  },
  dark: {
    icon: <Moon size={18} />,
    label: 'Dark',
  },
  system: {
    icon: <Monitor size={18} />,
    label: 'System',
  },
};

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Close dropdown on Escape key
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen]);

  const handleToggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleSelectTheme = (selectedTheme: Theme) => {
    setTheme(selectedTheme);
    setIsOpen(false);
  };

  const currentConfig = themeConfig[theme];

  return (
    <div className="theme-toggle" ref={containerRef}>
      <button
        className="btn btn--secondary btn--icon theme-toggle__button"
        onClick={handleToggleDropdown}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label="Theme menu"
        title={`Current theme: ${currentConfig.label}`}
        type="button"
      >
        {currentConfig.icon}
        <span className="sr-only">{currentConfig.label} theme</span>
      </button>

      {isOpen && (
        <div className="theme-toggle__dropdown" role="menu">
          {(Object.keys(themeConfig) as Theme[]).map((themeOption) => {
            const config = themeConfig[themeOption];
            const isSelected = theme === themeOption;

            return (
              <button
                key={themeOption}
                className="theme-toggle__option"
                onClick={() => handleSelectTheme(themeOption)}
                role="menuitem"
                aria-current={isSelected ? 'true' : undefined}
                type="button"
              >
                <span className="theme-toggle__option-icon" aria-hidden="true">
                  {config.icon}
                </span>
                <span className="theme-toggle__option-label">{config.label}</span>
                {isSelected && (
                  <span className="theme-toggle__checkmark" aria-hidden="true">
                    <Check size={16} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
