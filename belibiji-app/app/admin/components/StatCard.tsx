const colorMap = {
  green:  { bg: 'bg-green-50',  icon: 'bg-green-100', value: 'text-green-700' },
  yellow: { bg: 'bg-yellow-50', icon: 'bg-yellow-100', value: 'text-yellow-700' },
  blue:   { bg: 'bg-blue-50',   icon: 'bg-blue-100',   value: 'text-blue-700' },
  red:    { bg: 'bg-red-50',    icon: 'bg-red-100',    value: 'text-red-600' },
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
    <div className={`${c.bg} rounded-2xl p-5 flex items-center gap-4 border border-white shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300`}>
      <div className={`${c.icon} w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-sm border border-white/50`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className={`${c.value} text-2xl font-black leading-none truncate tracking-tight`}>{value}</div>
        <div className="text-slate-500 text-[10px] font-black uppercase tracking-[0.15em] mt-1.5">{label}</div>
        {sub && <div className="text-slate-400 text-[11px] mt-1 font-bold">{sub}</div>}
      </div>
    </div>
  );
}
