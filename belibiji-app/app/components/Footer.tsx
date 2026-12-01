"use client";

import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="bg-[#0f172a] text-gray-300 py-12 px-6 md:px-16 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          
          {/* Logo Section */}
          <div className="space-y-3">
            <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'var(--font-dm-serif)', fontStyle: 'italic' }}>
              Beli<span className="text-green-400">Biji</span>
            </h1>
            <p className="text-sm text-gray-400 leading-relaxed">
              Platform jual beli benih unggul bersertifikasi, literasi agronomi, dan konservasi keanekaragaman hayati pertanian Indonesia.
            </p>
          </div>

          {/* Navigasi */}
          <div>
            <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Navigasi</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-green-400 transition-colors">Home</Link></li>
              <li><Link href="/marketplace" className="hover:text-green-400 transition-colors">Marketplace</Link></li>
              <li><Link href="/edukasi" className="hover:text-green-400 transition-colors">Edukasi</Link></li>
              <li><Link href="/campaign" className="hover:text-green-400 transition-colors">Donasi</Link></li>
              <li><Link href="/about" className="hover:text-green-400 transition-colors">Tentang Kami</Link></li>
            </ul>
          </div>

          {/* Informasi Kontak & Sosmed */}
          <div className="space-y-6">
            <div>
              <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Kontak Kami</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2.5">
                  <span>✉️</span>
                  <span>halo@belibiji.id</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span>📞</span>
                  <span>+62 812-3456-7890</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span>📍</span>
                  <span>Bogor, Jawa Barat, Indonesia</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Media Sosial</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="hover:text-green-400 transition-colors flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300 font-semibold">IG</span>
                    <span>@belibiji.id</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-green-400 transition-colors flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300 font-semibold">TikTok</span>
                    <span>@belibiji.id</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-green-400 transition-colors flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300 font-semibold">YT</span>
                    <span>BeliBiji Agronomi</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Gabung Newsletter</h3>
            <p className="mb-4 text-sm text-gray-400">Dapatkan tips semai benih &amp; info varietas terbaru setiap minggu.</p>
            <form className="space-y-3" onSubmit={(event) => event.preventDefault()}>
              <input 
                type="email" 
                placeholder="Masukkan email Anda..." 
                className="w-full bg-[#1e293b] border border-gray-700 text-sm text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-green-500 outline-none"
              />
              <button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2.5 px-4 rounded-xl transition-all tracking-wider text-xs uppercase cursor-pointer shadow-sm"
              >
                Berlangganan
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>
            Copyright © 2026 BeliBiji. Seluruh hak cipta dilindungi.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-white transition-colors">Kebijakan Privasi</a>
            <span>•</span>
            <a href="#" className="hover:text-white transition-colors">Syarat &amp; Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;