const variantMap: Record<string, string> = {
  // Supplier status
  verified:   'bg-green-100 text-green-700',
  rejected:   'bg-red-100 text-red-600',
  pending:    'bg-yellow-100 text-yellow-700',
  // Order status
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-600',
  // Payment
  paid:       'bg-green-100 text-green-700',
  failed:     'bg-red-100 text-red-600',
  expired:    'bg-gray-100 text-gray-500',
  // Campaign
  active:     'bg-green-100 text-green-700',
  inactive:   'bg-gray-100 text-gray-500',
  // Product categories
  vegetable:  'bg-green-100 text-green-700',
  fruit:      'bg-orange-100 text-orange-700',
  grain:      'bg-yellow-100 text-yellow-700',
  herb:       'bg-teal-100 text-teal-700',
  flower:     'bg-pink-100 text-pink-700',
  other:      'bg-gray-100 text-gray-600',
  // Product Status
  requested:     'bg-blue-100 text-blue-700',
  communicating: 'bg-amber-100 text-amber-700',
  ready:         'bg-emerald-100 text-emerald-700',
  out_of_stock:  'bg-orange-100 text-orange-700',
  closed:        'bg-slate-100 text-slate-500',
  // Roles
  ADMIN:      'bg-purple-100 text-purple-700',
  CUSTOMER:   'bg-blue-100 text-blue-700',
  PETANI:     'bg-green-100 text-green-700',
  // Sentiment
  positive:   'bg-green-100 text-green-700',
  neutral:    'bg-yellow-100 text-yellow-700',
  negative:   'bg-red-100 text-red-600',
  unlabeled:  'bg-gray-100 text-gray-500',
};

interface Props {
  status: string;
}

export default function StatusBadge({ status }: Props) {
  const cls = variantMap[status] ?? 'bg-gray-100 text-gray-600';
  return (
    <span className={`inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${cls}`}>
      {status}
    </span>
  );
}
