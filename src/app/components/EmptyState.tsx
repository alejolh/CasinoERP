import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  color?: 'purple' | 'emerald' | 'cyan' | 'blue' | 'yellow';
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  color = 'purple'
}: EmptyStateProps) {
  const colorClasses = {
    purple: {
      bg: 'from-purple-950/30 via-black/50 to-purple-950/30',
      border: 'border-purple-400/20',
      gradient: 'from-transparent via-purple-400/40 to-transparent',
      iconBg: 'bg-purple-600/10',
      iconBorder: 'border-purple-400/30',
      iconColor: 'text-purple-400',
      titleColor: 'text-purple-200',
      descColor: 'text-purple-300/60',
      buttonBg: 'from-purple-600/80 to-purple-700/80 hover:from-purple-600 hover:to-purple-700',
      buttonShadow: 'shadow-purple-500/20 hover:shadow-purple-500/40'
    },
    emerald: {
      bg: 'from-emerald-950/30 via-black/50 to-emerald-950/30',
      border: 'border-emerald-400/20',
      gradient: 'from-transparent via-emerald-400/40 to-transparent',
      iconBg: 'bg-emerald-600/10',
      iconBorder: 'border-emerald-400/30',
      iconColor: 'text-emerald-400',
      titleColor: 'text-emerald-200',
      descColor: 'text-emerald-300/60',
      buttonBg: 'from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700',
      buttonShadow: 'shadow-emerald-500/20 hover:shadow-emerald-500/40'
    },
    cyan: {
      bg: 'from-cyan-950/30 via-black/50 to-cyan-950/30',
      border: 'border-cyan-400/20',
      gradient: 'from-transparent via-cyan-400/40 to-transparent',
      iconBg: 'bg-cyan-600/10',
      iconBorder: 'border-cyan-400/30',
      iconColor: 'text-cyan-400',
      titleColor: 'text-cyan-200',
      descColor: 'text-cyan-300/60',
      buttonBg: 'from-cyan-600/80 to-cyan-700/80 hover:from-cyan-600 hover:to-cyan-700',
      buttonShadow: 'shadow-cyan-500/20 hover:shadow-cyan-500/40'
    },
    blue: {
      bg: 'from-blue-950/30 via-black/50 to-blue-950/30',
      border: 'border-blue-400/20',
      gradient: 'from-transparent via-blue-400/40 to-transparent',
      iconBg: 'bg-blue-600/10',
      iconBorder: 'border-blue-400/30',
      iconColor: 'text-blue-400',
      titleColor: 'text-blue-200',
      descColor: 'text-blue-300/60',
      buttonBg: 'from-blue-600/80 to-blue-700/80 hover:from-blue-600 hover:to-blue-700',
      buttonShadow: 'shadow-blue-500/20 hover:shadow-blue-500/40'
    },
    yellow: {
      bg: 'from-yellow-950/30 via-black/50 to-yellow-950/30',
      border: 'border-yellow-400/20',
      gradient: 'from-transparent via-yellow-400/40 to-transparent',
      iconBg: 'bg-yellow-600/10',
      iconBorder: 'border-yellow-400/30',
      iconColor: 'text-yellow-400',
      titleColor: 'text-yellow-200',
      descColor: 'text-yellow-300/60',
      buttonBg: 'from-yellow-600/80 to-yellow-700/80 hover:from-yellow-600 hover:to-yellow-700',
      buttonShadow: 'shadow-yellow-500/20 hover:shadow-yellow-500/40'
    }
  };

  const classes = colorClasses[color];

  return (
    <div className={`relative backdrop-blur-xl bg-gradient-to-br ${classes.bg} border ${classes.border} rounded-2xl overflow-hidden shadow-xl p-12`}>
      <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${classes.gradient}`} />

      <div className="flex flex-col items-center justify-center text-center space-y-6">
        {/* Icon */}
        <div className={`w-24 h-24 ${classes.iconBg} rounded-2xl flex items-center justify-center border ${classes.iconBorder}`}>
          <Icon className={`w-12 h-12 ${classes.iconColor}`} />
        </div>

        {/* Title */}
        <h3 className={`text-2xl ${classes.titleColor} font-medium tracking-wide`}>
          {title}
        </h3>

        {/* Description */}
        <p className={`${classes.descColor} text-base max-w-md leading-relaxed`}>
          {description}
        </p>

        {/* Action Button */}
        {action && (
          <button
            onClick={action.onClick}
            className={`px-8 py-3 bg-gradient-to-r ${classes.buttonBg} text-white rounded-lg shadow-lg ${classes.buttonShadow} transition-all duration-300 font-medium tracking-wide mt-4`}
          >
            {action.label}
          </button>
        )}
      </div>

      <div className={`absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r ${classes.gradient}`} />
    </div>
  );
}
