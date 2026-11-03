'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/admin',                label: 'Dashboard' },
  { href: '/admin/users',          label: 'Pengguna' },
  { href: '/admin/suppliers',      label: 'Supplier' },
  { href: '/admin/seed-varieties', label: 'Varietas Benih' },
  { href: '/admin/products',       label: 'Produk' },
  { href: '/admin/certifications', label: 'Tinjauan Sertifikasi' },
  { href: '/admin/orders',         label: 'Pesanan' },
  { href: '/admin/campaigns',      label: 'Campaign' },
  { href: '/admin/donations',      label: 'Donasi' },
  { href: '/admin/productReview',  label: 'Product Review' },
  { href: '/admin/edukasi',        label: 'Edukasi' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return <>
    <aside className="hidden lg:flex w-60 min-h-screen bg-gradient-to-b from-green-600 to-green-800 dark:from-gray-900 dark:to-gray-950 fixed top-0 left-0 bottom-0 z-50 flex-col shadow-xl border-r border-transparent dark:border-gray-800 transition-colors">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/15">
        <img src="/asset/belibiji-logo.png" alt="BeliBiji" className="w-12 h-12 object-contain rounded-lg" />
        <div>
          <span className="block text-2xl font-extrabold leading-none">
            <span className="text-yellow-400">Beli</span><span className="text-green-400">Biji</span>
          </span>
          <span className="block text-white/80 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Admin Panel</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="min-h-0 overflow-y-auto flex-1 px-3 py-4 flex flex-col gap-1">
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
                  ? 'bg-white/20 dark:bg-green-900/40 text-white font-black'
                  : 'text-white/70 dark:text-gray-400 hover:bg-white/10 dark:hover:bg-gray-800 hover:text-white dark:hover:text-gray-200 font-bold'
              }`}
            >
              <span className="flex-1">{item.label}</span>
              {active && <span className="w-2 h-2 rounded-full bg-yellow-300 dark:bg-green-400 shadow-[0_0_8px_rgba(253,224,71,0.6)] dark:shadow-[0_0_8px_rgba(74,222,128,0.6)]" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 pb-6 border-t border-white/15 pt-4">
        <Link href="/" className="text-white/55 dark:text-gray-500 text-xs hover:text-white dark:hover:text-gray-300 transition-colors">
          ← Kembali ke App
        </Link>
      </div>
    </aside>
    <nav aria-label="Navigasi admin seluler" className="lg:hidden fixed bottom-0 inset-x-0 z-40 flex gap-2 overflow-x-auto border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 shadow-lg">
      {navItems.map((item) => <Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold ${pathname === item.href ? 'bg-green-600 text-white' : 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-200'}`}>{item.label}</Link>)}
    </nav>
  </>;
}
