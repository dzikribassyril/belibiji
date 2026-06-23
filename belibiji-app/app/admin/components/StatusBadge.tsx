const variantMap: Record<string, string> = {
  // Supplier status
  verified:   'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  rejected:   'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  pending:    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  // Order status
  confirmed:  'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  processing: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  shipped:    'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400',
  delivered:  'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  cancelled:  'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  // Payment
  paid:       'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  failed:     'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  expired:    'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
  // Campaign
  active:     'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  inactive:   'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
  // Product categories
  vegetable:  'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  fruit:      'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
  grain:      'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  herb:       'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400',
  flower:     'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400',
  other:      'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
  // Product Status
  requested:     'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  communicating: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  ready:         'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
  out_of_stock:  'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
  closed:        'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
  // Roles
  ADMIN:      'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  CUSTOMER:   'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  PETANI:     'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  // Sentiment
  positive:   'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  neutral:    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  negative:   'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  unlabeled:  'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
};

interface Props {
  status: string;
}

export default function StatusBadge({ status }: Props) {
  const cls = variantMap[status] ?? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400';
  return (
    <span className={`inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${cls}`}>
      {status}
    </span>
  );
}
