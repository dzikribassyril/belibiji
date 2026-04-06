import Image from "next/image";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-white font-open-sans">
      <div className="flex w-full max-w-5xl gap-12 items-center">
        <section className="flex-1 text-center">
          <Image
            src="/asset/belibiji-logo.png"
            alt="BeliBiji Illustration"
            width={220}
            height={220}
            className="mb-3"
            priority
          />
          <h1 className="text-2xl text-gray-800 my-2.5">Mari bekerja sama dengan BeliBiji</h1>
          <p className="text-gray-600 m-0">Menyimpan, Menyebarkan, dan Melestarikan Benih Tumbuhan</p>
        </section>

        <section className="flex-1 flex justify-center">
          <div className="w-full max-w-md p-10 shadow-lg rounded-lg text-center">
            <h2 className="mt-0 mb-2 text-gray-800">Daftar Sekarang</h2>
            <p className="mt-0 mb-5 text-gray-600">
              Sudah punya akun BeliBiji? <Link href="/auth/login" className="text-green-600 no-underline font-bold">Masuk</Link>
            </p>

            <button type="button" className="w-full p-2.5 bg-white border border-gray-300 rounded-lg cursor-pointer font-bold flex items-center justify-center gap-2.5">
              <Image
                src="/asset/google-icon.png"
                alt="Google"
                width={20}
                height={20}
                className="w-5 h-5 object-contain"
              />
              Google
            </button>

            <div className="my-5 border-b border-gray-300 relative">
              <span className="bg-white px-2.5 text-gray-500">atau</span>
            </div>

            <div className="text-left">
              <label htmlFor="emailOrPhone" className="block mb-2 text-gray-800 text-sm">Nomor HP atau E-mail</label>
              <input
                id="emailOrPhone"
                type="text"
                placeholder="Contoh: example@email.com"
                className="w-full p-3 border border-gray-300 rounded-lg box-border text-sm"
              />
            </div>

            <button type="button" className="w-full p-3 bg-gray-300 text-gray-500 border-none rounded-lg mt-5 font-bold cursor-not-allowed" disabled>
              Daftar
            </button>

            <p className="mt-3.5 mb-0 text-gray-600 text-sm leading-relaxed">
              Dengan mendaftar, saya menyetujui <br />
              <span className="text-green-600 cursor-pointer">Syarat & Ketentuan</span> serta <span className="text-green-600 cursor-pointer">Kebijakan Privasi BeliBiji</span>.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
