import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
  variant?: 'icon-only' | 'with-label';
  className?: string;
}

export function ThemeToggle({ variant = 'icon-only', className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
        theme === 'dark'
          ? 'border-cyan-400/30 bg-cyan-600/10 text-cyan-300 hover:bg-cyan-600/20'
          : 'border-slate-400/30 bg-slate-100 text-slate-700 hover:bg-slate-200'
      } ${className}`}
      title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
    >
      {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      {variant === 'with-label' && (
        <span className="text-sm">{theme === 'dark' ? 'Día' : 'Noche'}</span>
      )}
    </button>
  );
}
