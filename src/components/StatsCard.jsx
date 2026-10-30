import { motion } from 'framer-motion';

export default function StatsCard({ title, value, subtitle, icon: Icon, colorName = 'indigo', delay = 0 }) {
  const colorMap = {
    indigo: {
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
      iconText: 'text-indigo-600 dark:text-indigo-400',
      accent: '#4F46E5',
    },
    emerald: {
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconText: 'text-emerald-600 dark:text-emerald-400',
      accent: '#10B981',
    },
    rose: {
      iconBg: 'bg-rose-50 dark:bg-rose-500/10',
      iconText: 'text-rose-600 dark:text-rose-400',
      accent: '#EF4444',
    },
    amber: {
      iconBg: 'bg-amber-50 dark:bg-amber-500/10',
      iconText: 'text-amber-600 dark:text-amber-400',
      accent: '#F59E0B',
    },
  };

  const colors = colorMap[colorName] || colorMap.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: 'easeOut' }}
      className="card group cursor-default h-full before:absolute before:left-0 before:top-0 before:h-1 before:w-full before:opacity-0 before:transition-opacity hover:before:opacity-100"
      style={{ '--stat-accent': colors.accent, '--tw-before-bg-opacity': 1 }}
    >
      <div className="p-5 h-full flex flex-col justify-between border-t-4 border-transparent" style={{ borderTopColor: `${colors.accent}22` }}>
        <div className="flex items-start justify-between mb-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              {title}
            </p>
            <h3 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
              {value}
            </h3>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colors.iconBg} ${colors.iconText}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        
        {subtitle && (
          <p className="text-[12px] font-medium text-[var(--text-muted)]">
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
}
