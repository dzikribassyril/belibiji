"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import CampaignCard from '@/app/components/CampaignCard';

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

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans transition-colors">
      <Header />

      {/* Hero Banner */}
      <section
        className="relative h-96 bg-cover flex flex-col justify-end pb-8 px-5 text-white"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/asset/donasi.png')",
          backgroundPosition: 'center 90%',
          backgroundSize: 'cover',
        }}
      >
        <h1 className="text-6xl mb-5 max-w-6xl font-black">
          Kampanye Donasi
        </h1>
        <p className="text-xl max-w-2xl">
          Dukung pelestarian alam dan pertanian berkelanjutan melalui kampanye sosial kami
        </p>
      </section>

      {/* Main Content */}
      <main className="px-5 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-wide">Kampanye Aktif</h2>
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
            {campaigns.map((campaign) => (
              <CampaignCard
                key={campaign.campaignId}
                campaign={campaign}
                onClick={handleCampaignClick}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
