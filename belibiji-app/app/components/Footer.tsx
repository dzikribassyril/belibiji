"use client";

import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="bg-[#0f172a] text-gray-300 py-10 px-6 md:px-16 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          
          {/* Logo Section */}
          <div className="flex items-start">
            <h1 className="text-5xl font-bold text-white" style={{ fontFamily: 'var(--font-dm-serif)', fontStyle: 'italic' }}>BeliBiji</h1>
          </div>

          {/* Navigasi */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-lg">NAVIGASI</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">Tentang Kami</Link></li>
              <li><Link href="/marketplace" className="hover:text-white transition-colors">Marketplace</Link></li>
              <li><Link href="/edukasi" className="hover:text-white transition-colors">Edukasi</Link></li>
              <li><Link href="/campaign" className="hover:text-white transition-colors">Donasi</Link></li>
            </ul>
          </div>

          {/* Informasi Kontak & Sosmed */}
          <div className="space-y-8">
            <div>
              <h3 className="text-white font-semibold mb-4 text-lg">INFORMASI KONTAK</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <span>alfarisy@belibiji.com</span>
                </li>
                <li className="flex items-center gap-3">
                  <span>08123456789</span>
                </li>
                <li className="flex items-center gap-3">
                  <span>Jln. ABC no 123</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4 text-lg">LINK MEDIA SOSIAL</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <a href="#" className="hover:text-white transition-colors">@belibiji</a>
                </li>
                <li className="flex items-center gap-3">
                  <a href="#" className="hover:text-white transition-colors">@belibiji</a>
                </li>
                <li className="flex items-center gap-3">
                  <a href="#" className="hover:text-white transition-colors">@belibiji</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-lg uppercase">Gabung Newsletter</h3>
            <p className="mb-4">Dapatkan info terbaru</p>
            <form className="space-y-3" onSubmit={(event) => event.preventDefault()}>
              <input 
                type="email" 
                placeholder="Masukkan email Anda...." 
                className="w-full bg-[#1e293b] border-none rounded-md px-4 py-2 focus:ring-1 focus:ring-blue-500 outline-none"
              />
              <button 
                type="submit" 
                className="w-full border border-teal-600 text-teal-400 hover:bg-teal-600 hover:text-white font-bold py-2 px-4 rounded transition-all tracking-widest text-sm"
              >
                SUBMIT
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Section (Aspek Legal) */}
        <div className="pt-8 border-t border-gray-700">
          <div className="bg-[#020617] p-6 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h4 className="text-white font-semibold mb-2 uppercase text-sm tracking-wider">Aspek Legal</h4>
              <p className="text-xs text-gray-400">
                Copyright © 2024 BeliBiji. All rights reserved | 
                <a href="#" className="hover:underline ml-1">Privacy Policy</a> | 
                <a href="#" className="hover:underline ml-1">Terms of Service</a>
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2 uppercase text-sm tracking-wider">Elemen Tambahan</h4>
              <p className="text-xs text-gray-400 hover:underline cursor-pointer">Sitemap</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;