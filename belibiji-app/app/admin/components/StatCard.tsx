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
    <div className={`${c.bg} rounded-2xl p-5 flex items-center gap-4 border border-white shadow-sm hover:-translate-y-0.5 transition-transform`}>
      <div className={`${c.icon} w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className={`${c.value} text-2xl font-black leading-none truncate`}>{value}</div>
        <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mt-1">{label}</div>
        {sub && <div className="text-gray-400 text-xs mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}
