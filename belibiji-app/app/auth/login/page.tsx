import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="min-h-screen m-0 bg-white bg-[radial-gradient(circle_at_15%_20%,#e8f8ee_0,transparent_36%),radial-gradient(circle_at_90%_10%,#eaf3ff_0,transparent_30%)] font-sans">
      <div className="min-h-screen p-5 md:p-[20px]">
        
        {/* Header / Brand */}
        <header className="text-center py-2 pb-5">
          <div className="inline-flex items-center gap-[10px] text-[#31353b] font-extrabold text-2xl">
            <Image src="/asset/belibiji-logo.png" alt="BeliBiji" width={28} height={28} />
            <span>BeliBiji</span>
          </div>
        </header>

        {/* Login Section */}
        <section className="flex justify-center items-center p-5">
          <div className="bg-white p-6 md:p-[35px] rounded-xl shadow-[0_4px_25px_rgba(0,0,0,0.1)] w-full max-w-[400px] text-center">
            
            {/* Card Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-[25px] gap-2 md:gap-0">
              <h2 className="text-xl font-bold m-0 text-[#31353b]">Masuk ke BeliBiji</h2>
              <Link href="/auth/register" className="text-[#03ac0e] no-underline font-bold text-sm">
                Daftar
              </Link>
            </div>

            {/* Input Group */}
            <div className="text-left mb-[15px]">
              <input 
                type="text" 
                placeholder="Nomor HP atau Email" 
                className="w-full p-3 border border-[#e5e7e9] rounded-lg text-sm box-border focus:outline-none focus:border-[#03ac0e] transition-colors"
              />
              <small className="text-[#9fa6b0] text-[12px] mt-1 block">Contoh: 08123456789</small>
            </div>

            {/* Help Link */}
            <div className="text-right mb-5">
              <a href="#" className="text-[#03ac0e] no-underline font-bold text-sm">
                Butuh bantuan?
              </a>
            </div>

            {/* Submit Button */}
            <button 
              type="button" 
              className="w-full p-3 bg-[#e5e7e9] text-[#9fa6b0] border-none rounded-lg font-bold cursor-not-allowed"
              disabled
            >
              Selanjutnya
            </button>

            {/* Divider */}
            <div className="my-[25px] border-t border-[#e5e7e9] relative">
              <span className="absolute -top-[10px] left-1/2 -translate-x-1/2 bg-white px-[10px] text-[#9fa6b0] text-[13px] whitespace-nowrap">
                atau masuk dengan
              </span>
            </div>

            {/* Social Login */}
            <div className="mt-[6px]">
              <button type="button" className="w-full bg-white border border-[#e5e7e9] p-[10px] rounded-lg mb-[10px] font-bold flex items-center justify-center gap-[10px] cursor-pointer hover:bg-gray-50 transition-colors">
                <Image
                  src="/asset/google-icon.png"
                  alt="Google"
                  width={20}
                  height={20}
                  className="w-5 h-5 object-contain"
                />
                Google
              </button>
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}