import React from 'react';

const DashboardCard = ({ title, value, icon: Icon, color, subtitle }) => {
  const getColorClasses = (col) => {
    switch (col) {
      case 'blue':
        return {
          bg: 'bg-blue-50 dark:bg-blue-950/20',
          text: 'text-blue-600 dark:text-blue-400',
          border: 'border-blue-100 dark:border-blue-900/30'
        };
      case 'amber':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/20',
          text: 'text-amber-600 dark:text-amber-400',
          border: 'border-amber-100 dark:border-amber-900/30'
        };
      case 'emerald':
        return {
          bg: 'bg-emerald-50 dark:bg-emerald-950/20',
          text: 'text-emerald-600 dark:text-emerald-400',
          border: 'border-emerald-100 dark:border-emerald-900/30'
        };
      case 'rose':
        return {
          bg: 'bg-rose-50 dark:bg-rose-950/20',
          text: 'text-rose-600 dark:text-rose-400',
          border: 'border-rose-100 dark:border-rose-900/30'
        };
      default:
        return {
          bg: 'bg-slate-50 dark:bg-slate-800/40',
          text: 'text-slate-600 dark:text-slate-400',
          border: 'border-slate-100 dark:border-slate-800'
        };
    }
  };

  const classes = getColorClasses(color);

  return (
    <div className={`p-6 bg-white dark:bg-slate-900 rounded-2xl border ${classes.border} shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between`}>
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">{title}</span>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white leading-none">{value}</h3>
        {subtitle && (
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 block">{subtitle}</span>
        )}
      </div>
      <div className={`p-3.5 rounded-xl ${classes.bg} ${classes.text} flex items-center justify-center flex-shrink-0`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );
};

export default DashboardCard;
