"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { clearSession, getUser } from '@/lib/api';
import { useRouter } from 'next/navigation';
import ConfirmDialog from './ConfirmDialog';

interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    setUser(getUser());
  }, []);

  function handleLogout() {
    clearSession();
    setUser(null);
    setIsMenuOpen(false);
  }

  const router = useRouter();
  
  return (
    <nav className="relative flex justify-between items-center px-5 py-4 bg-white border-b-2 border-gray-100">
      {isMenuOpen && (
        <div
          className="fixed inset-0 backdrop-blur-sm z-40"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <div className="text-2xl font-extrabold text-yellow-400">
        Beli<span className="text-green-400">Biji</span>
      </div>

      <div className="flex gap-3 items-center">
        <Link
          href="/"
          className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 no-underline transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          Home
        </Link>
        <Link
          href="/marketplace"
          className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 no-underline transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          Marketplace
        </Link>
        <Link
          href="/donate"
          className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 no-underline transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          Donasi
        </Link>
        <Link
          href="/about"
          className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 no-underline transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          Tentang Kami
        </Link>
        <span className="text-xl">🔔</span>

        {user ? (
          <div className="relative">
            <button
              type="button"
              className="flex items-center gap-3 rounded-full border border-gray-200 bg-white px-3 py-2 shadow-sm hover:shadow-md"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <div className="w-9 h-9 rounded-full bg-green-400 text-white font-bold flex items-center justify-center text-sm">
                {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-semibold text-gray-800">{user.name ?? user.email}</span>
            </button>

            {isMenuOpen && (
              <div className="absolute top-14 right-0 w-72 bg-white rounded-2xl p-5 shadow-2xl z-50 border-2 border-green-400">
                <div className="relative mb-5">
                  <button
                    type="button"
                    className="absolute top-0 right-0 bg-transparent border-none font-bold cursor-pointer text-lg"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    X
                  </button>
                  <div className="flex items-center gap-4 mt-2.5">
                    <div className="w-12 h-12 bg-green-400 rounded-full flex justify-center items-center text-xl text-white">
                      {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold">{user.name ?? user.email}</h3>
                      <p className="text-sm text-gray-500">Akun Terverifikasi</p>
                    </div>
                  </div>
                </div>

                <ul className="list-none p-0 m-0 space-y-3 text-sm text-gray-700">
                  <li onClick={() => router.push('/profile/user-profile')} className="py-3 font-semibold border-b border-gray-100 cursor-pointer hover:text-yellow-500 transition-colors" >Profil</li>
                  <li className="py-3 font-semibold border-b border-gray-100">
                    Keranjang <span className="bg-red-700 text-white px-2 py-0.5 rounded-full text-xs">67</span>
                  </li>
                  <li className="py-3 font-semibold border-b border-gray-100">Riwayat Donasi</li>
                  <li className="py-3 font-semibold border-b border-gray-100">Pengaturan</li>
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
          <div className="flex gap-3 items-center">
            <Link
              href="/auth/login"
              className="rounded-full px-3 py-2 text-sm font-semibold text-gray-800 no-underline transition duration-200 hover:bg-yellow-100 hover:text-yellow-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
            >
              Masuk
            </Link>
            <Link
              href="/auth/register"
              className="bg-gradient-to-r from-yellow-400 to-green-400 px-4 py-1.5 rounded-full text-white no-underline font-semibold transition duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300"
            >
              Daftar
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
