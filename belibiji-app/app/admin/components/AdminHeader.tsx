'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession } from '@/lib/api/auth';
import type { AdminUser } from '../hooks/useAdminAuth';

interface Props {
  user: AdminUser | null;
  title: string;
}

export default function AdminHeader({ user, title }: Props) {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDarkMode(true);
    }
  };

  const handleLogout = () => {
    clearSession();
    router.replace('/auth/login');
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-7 py-4 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 shadow-sm transition-colors">
      {/* Left */}
      <div>
        <h1 className="text-xl font-black text-green-900 dark:text-green-400 leading-none">{title}</h1>
        <p className="text-sm text-gray-400 mt-1">
          {new Date().toLocaleDateString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle */}
        <button onClick={toggleDarkMode} className="text-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
          {isDarkMode ? '☀️' : '🌙'}
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-black text-base shadow-md">
            {user?.name?.charAt(0).toUpperCase() ?? 'A'}
          </div>
          <div className="hidden sm:block">
            <p className="text-base font-black text-slate-900 dark:text-white leading-none">{user?.name ?? 'Admin'}</p>
            <p className="text-sm text-green-500 font-semibold mt-0.5">Administrator</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
        >
          Keluar
        </button>
      </div>
    </header>
  );
}
