'use client';

import { useRouter } from 'next/navigation';
import { clearSession } from '@/lib/api/auth';
import type { AdminUser } from '../hooks/useAdminAuth';

interface Props {
  user: AdminUser | null;
  title: string;
}

export default function AdminHeader({ user, title }: Props) {
  const router = useRouter();

  const handleLogout = () => {
    clearSession();
    router.replace('/auth/login');
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-7 py-4 bg-white border-b border-gray-100 shadow-sm">
      {/* Left */}
      <div>
        <h1 className="text-xl font-black text-green-900 leading-none">{title}</h1>
        <p className="text-sm text-gray-400 mt-1">
          {new Date().toLocaleDateString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-black text-base shadow-md">
            {user?.name?.charAt(0).toUpperCase() ?? 'A'}
          </div>
          <div className="hidden sm:block">
            <p className="text-base font-black text-slate-900 leading-none">{user?.name ?? 'Admin'}</p>
            <p className="text-sm text-green-500 font-semibold mt-0.5">Administrator</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors"
        >
          Keluar
        </button>
      </div>
    </header>
  );
}
