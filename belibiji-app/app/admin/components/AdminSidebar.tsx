'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/admin',                label: 'Dashboard' },
  { href: '/admin/users',          label: 'Pengguna' },
  { href: '/admin/suppliers',      label: 'Supplier' },
  { href: '/admin/seed-varieties', label: 'Varietas Benih' },
  { href: '/admin/products',       label: 'Produk' },
  { href: '/admin/orders',         label: 'Pesanan' },
  { href: '/admin/campaigns',      label: 'Campaign' },
  { href: '/admin/donations',      label: 'Donasi' },
  {href:'/admin/productReview',label:'Product Review'}
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 min-h-screen bg-gradient-to-b from-green-600 to-green-800 fixed top-0 left-0 bottom-0 z-50 flex flex-col shadow-xl">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/15">
        <img src="/asset/belibiji-logo.png" alt="BeliBiji" className="w-10 h-10 object-contain rounded-lg" />
        <div>
          <span className="block text-yellow-200 font-black text-xl leading-none tracking-tight">BeliBiji</span>
          <span className="block text-white/80 text-xs font-bold uppercase tracking-widest mt-1">Admin Panel</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map((item) => {
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-5 py-3 rounded-xl text-base transition-all ${
                active
                  ? 'bg-white/20 text-white font-black'
                  : 'text-white/70 hover:bg-white/10 hover:text-white font-bold'
              }`}
            >
              <span className="flex-1">{item.label}</span>
              {active && <span className="w-2 h-2 rounded-full bg-yellow-300 shadow-[0_0_8px_rgba(253,224,71,0.6)]" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 pb-6 border-t border-white/15 pt-4">
        <Link href="/" className="text-white/55 text-xs hover:text-white transition-colors">
          ← Kembali ke App
        </Link>
      </div>
    </aside>
  );
}
