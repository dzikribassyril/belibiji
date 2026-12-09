"use client";
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import CampaignCard from '@/app/components/CampaignCard';
import FadeIn from '@/app/components/FadeIn';

interface Campaign {
  campaignId: string;
  title: string;
  description: string;
  targetAmount: number;
  collectedAmount: number;
  image?: string;
  category?: string;
}

export default function Campaign() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSearch, setNewSearch] = useState('');
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
        const endpoint = `${apiUrl}/api/v1/campaign/conservations`;        
        const response = await fetch(endpoint);
        const json = await response.json();
        
        if (json.data) {
          setCampaigns(json.data);
        } else if (Array.isArray(json)) {
          setCampaigns(json);
        }
      } catch (error) {
        console.error("Gagal mengambil kampanye:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  const handleCampaignClick = (campaignId: string) => {
    router.push(`/campaign/${campaignId}`);
  };

  useEffect(() => {
    const query = searchParams.get('query');
    if (query) {
      searchCampaigns(query);
    }
  }, [searchParams]);

  function searchCampaigns(query: string) {
    const filteredCampaigns = campaigns.filter(campaign =>
      campaign.title.toLowerCase().includes(query.toLowerCase())
    );
    setCampaigns(filteredCampaigns);
  }

  const handleSearchAgain = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newSearch.trim() !== "") {
      router.push(`/campaign?q=${encodeURIComponent(newSearch)}`);
    }
  };

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans transition-colors">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative h-96 bg-cover bg-center flex flex-col justify-center px-5 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/asset/donasi.png')",
        }}
      >
        <FadeIn direction="up" delay={0.1}>
          <h1 className="text-5xl md:text-6xl mb-5 max-w-6xl font-black">
            Kampanye Donasi
          </h1>
        </FadeIn>
        <FadeIn direction="up" delay={0.3}>
          <p className="text-lg md:text-xl max-w-2xl">
            Dukung pelestarian alam dan pertanian berkelanjutan melalui kampanye sosial kami
          </p>
        </FadeIn>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-wide">Kampanye Aktif</h2>
        </div>
        <div className="sticky top-0 z-30 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-700/80 p-4 shadow-sm transition-colors">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          
          <div className="relative flex-grow">
            <input 
              type="text" 
              value={newSearch}
              onChange={(e) => setNewSearch(e.target.value)}
              onKeyDown={handleSearchAgain}
              placeholder="Cari benih, sayuran, atau hasil panen..."
              className="w-full pl-12 pr-10 py-2.5 border-2 border-green-400 dark:border-green-600 rounded-full outline-none focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/30 transition text-gray-900 dark:text-white bg-white dark:bg-gray-700 placeholder:text-gray-400 dark:placeholder:text-gray-400 shadow-sm"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 dark:text-green-400 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
            {newSearch && (
              <button
                type="button"
                onClick={() => setNewSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 rounded-full p-1 transition"
                title="Hapus input"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
        {loading ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            Memuat kampanye...
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            Tidak ada kampanye tersedia
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((campaign, index) => (
              <FadeIn key={campaign.campaignId} direction="up" delay={0.15 * index}>
                <CampaignCard
                  campaign={campaign}
                  onClick={handleCampaignClick}
                />
              </FadeIn>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
