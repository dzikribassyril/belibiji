"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { clearSession, getUser } from '@/lib/api';
import { useRouter } from 'next/navigation';
import ConfirmDialog from './ConfirmDialog';
import { getCart } from '@/lib/cartCookie';

interface AuthUser {
  id: string;
  email: string;
  name?: string;
  imageUrl?: string;
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    setUser(getUser());
    
    // Get actual cart count from cookies
    try {
      const cart = getCart();
      const totalItems = Array.isArray(cart) 
        ? cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0)
        : 0;
      setCartCount(totalItems || 0);
    } catch (error) {
      console.error('Error loading cart count:', error);
      setCartCount(0);
    }

    // Listen for storage changes (updates from other tabs)
    const handleStorageChange = () => {
      try {
        const updatedCart = getCart();
        const updatedTotal = Array.isArray(updatedCart)
          ? updatedCart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0)
          : 0;
        setCartCount(updatedTotal || 0);
      } catch (error) {
        console.error('Error updating cart count:', error);
        setCartCount(0);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Initial Dark Mode check
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }

    return () => window.removeEventListener('storage', handleStorageChange);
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

  function handleLogout() {
    clearSession();
    
    setUser(null);
    setIsMenuOpen(false);
  }

  const router = useRouter();
  
  return (
    <nav className="relative flex justify-between items-center px-5 py-4 bg-white dark:bg-gray-900 border-b-2 border-gray-100 dark:border-gray-800 transition-colors">
      {/* Backdrop untuk menutup menu saat klik di luar */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 backdrop-blur-sm z-40"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Logo - SEKARANG BISA DIKLIK UNTUK KE HOME */}
      <Link href="/" className="text-2xl font-extrabold text-yellow-400 hover:opacity-80 transition cursor-pointer" style={{ fontFamily: 'var(--font-dm-serif)', fontStyle: 'italic' }}>
        Beli<span className="text-green-400">Biji</span>
      </Link>

      {/* Navigasi Tengah & Kanan */}
      <div className="flex gap-2 md:gap-4 items-center">
        <Link
          href="/"
          className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 dark:text-gray-200 transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 dark:hover:bg-gray-800 dark:hover:text-yellow-400"
        >
          Home
        </Link>
        <Link
          href="/marketplace"
          className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 dark:text-gray-200 transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 dark:hover:bg-gray-800 dark:hover:text-yellow-400"
        >
          Marketplace
        </Link>
        <Link
          href="/edukasi"
          className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 transition duration-200 hover:bg-yellow-100 hover:text-yellow-800"
        >
          Edukasi
        </Link>
        <Link
          href="/campaign"
          className="hidden md:block rounded-full px-3 py-2 text-sm font-semibold text-gray-800 dark:text-gray-200 transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 dark:hover:bg-gray-800 dark:hover:text-yellow-400"
        >
          Donasi
        </Link>
        <Link
          href="/about"
          className="hidden md:block rounded-full px-3 py-2 text-sm font-semibold text-gray-800 dark:text-gray-200 transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 dark:hover:bg-gray-800 dark:hover:text-yellow-400"
        >
          Tentang Kami
        </Link>

        {/* Ikon Keranjang dengan Badge */}
        <Link href="/cart" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition duration-200">
          <span className="text-2xl">🛒</span>
          {cartCount > 0 && (
            <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-gray-900">
              {cartCount}
            </span>
          )}
        </Link>

        {/* Dark Mode Toggle */}
        <button onClick={toggleDarkMode} className="text-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition">
          {isDarkMode ? '☀️' : '🌙'}
        </button>

        {/* Auth Section */}
        {user ? (
          <div className="relative">
            <button
              type="button"
              className="flex items-center gap-3 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 shadow-sm hover:shadow-md transition"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <div className="w-9 h-9 rounded-full bg-green-400 text-white font-bold flex items-center justify-center text-sm overflow-hidden border border-gray-100 dark:border-gray-600">
                {user.imageUrl ? (
                  <img src={user.imageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()
                )}
              </div>
              <span className="hidden sm:block text-sm font-semibold text-gray-800 dark:text-gray-200">
                {user.name || user.email}
              </span>
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <div className="absolute top-14 right-0 w-72 bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-2xl z-50 border-2 border-green-400 dark:border-gray-600">
                <div className="relative mb-5">
                  <button
                    type="button"
                    className="absolute top-0 right-0 font-bold text-lg text-gray-400 hover:text-black dark:hover:text-white"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    ✕
                  </button>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="w-12 h-12 bg-green-400 rounded-full flex justify-center items-center text-xl text-white font-bold overflow-hidden border-2 border-white dark:border-gray-700 shadow-sm">
                      {user.imageUrl ? (
                        <img src={user.imageUrl} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white truncate w-40">{user.name || user.email}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Akun Terverifikasi</p>
                    </div>
                  </div>
                </div>

                <ul className="list-none p-0 m-0 space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  <Link href="/profile/user-profile" onClick={() => setIsMenuOpen(false)}>
                    <li className="py-3 px-2 font-semibold border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition">Profil</li>
                  </Link>
                  <Link href="/cart" onClick={() => setIsMenuOpen(false)}>
                    <li className="py-3 px-2 font-semibold border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition flex justify-between items-center">
                      Keranjang 
                      <span className="bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full text-xs font-bold">
                        {cartCount > 0 ? cartCount : '0'}
                      </span>
                    </li>
                  </Link>
                  <Link href="/order/order-history" onClick={() => setIsMenuOpen(false)}>
                    <li className="py-3 px-2 font-semibold border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer">Riwayat Pesanan</li>
                  </Link>
                  <Link href="/donation-history" onClick={() => setIsMenuOpen(false)}>
                    <li className="py-3 px-2 font-semibold border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer">Riwayat Donasi</li>
                  </Link>
                  <li className="py-3 px-2 font-semibold border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer">Pengaturan</li>
                </ul>

                <button
                  type="button"
                  className="mt-6 w-full rounded-full bg-red-500 px-4 py-3 text-white font-bold hover:bg-red-600"
                  onClick={() => setShowLogoutConfirm(true)}
                >
                   Keluar
                </button>
                
                {showLogoutConfirm && (
              <ConfirmDialog
               message="Apakah kamu yakin ingin keluar?"
               onConfirm={() => {
                setShowLogoutConfirm(false);
                handleLogout();
                }}
                onCancel={() => setShowLogoutConfirm(false)}
                />
)}
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-2 items-center">
            <Link
              href="/auth/login"
              className="rounded-full px-4 py-2 text-sm font-semibold text-gray-800 dark:text-gray-200 hover:bg-yellow-100 dark:hover:bg-gray-800 transition"
            >
              Masuk
            </Link>
            <Link
              href="/auth/register"
              className="bg-gradient-to-r from-yellow-400 to-green-400 px-5 py-2 rounded-full text-white font-semibold transition hover:brightness-110 shadow-md"
            >
              Daftar
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}