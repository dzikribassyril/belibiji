const colorMap = {
  green:  { bg: 'bg-green-50 dark:bg-green-900/30',  icon: 'bg-green-100 dark:bg-green-800', value: 'text-green-700 dark:text-green-400' },
  yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/30', icon: 'bg-yellow-100 dark:bg-yellow-800', value: 'text-yellow-700 dark:text-yellow-400' },
  blue:   { bg: 'bg-blue-50 dark:bg-blue-900/30',   icon: 'bg-blue-100 dark:bg-blue-800',   value: 'text-blue-700 dark:text-blue-400' },
  red:    { bg: 'bg-red-50 dark:bg-red-900/30',    icon: 'bg-red-100 dark:bg-red-800',    value: 'text-red-600 dark:text-red-400' },
};

interface Props {
  value: string | number;
  label: string;
  icon: string;
  color?: keyof typeof colorMap;
  sub?: string;
}

export default function StatCard({ value, label, icon, color = 'green', sub }: Props) {
  const c = colorMap[color];
  return (
    <div className={`${c.bg} rounded-2xl p-5 flex items-center gap-4 border border-white dark:border-gray-700 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300`}>
      <div className={`${c.icon} w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-sm border border-white/50 dark:border-gray-600`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className={`${c.value} text-2xl font-black leading-none truncate tracking-tight`}>{value}</div>
        <div className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-[0.15em] mt-1.5">{label}</div>
        {sub && <div className="text-slate-400 dark:text-slate-500 text-[11px] mt-1 font-bold">{sub}</div>}
      </div>
    </div>
  );
}
