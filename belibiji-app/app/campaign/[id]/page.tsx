"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import { getCookie } from '@/lib/cookies';

declare global {
  interface Window {
    snap: {
      pay: (token: string, options: any) => void;
    };
  }
}


interface Campaign {
  campaignId: string;
  title: string;
  description: string;
  summary?: string | null;
  activityFocus?: string | null;
  updates?: { updateId: string; title: string; content: string; publishedAt: string }[];
  targetAmount: number;
  collectedAmount: number;
  image_url?: string;
  category?: string;
  createdAt?: string;
  endDate?: string;
  organizer?: string;
}

interface Donation {
  donationId: string;
  userName: string;
  amount: number;
  createdAt: string;
  message?: string;
}

export default function CampaignDetail() {
  const params = useParams();
  const campaignId = params.id as string;
  const router = useRouter();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [donationAmount, setDonationAmount] = useState('');
  const [donationMessage, setDonationMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);


  // Inside component, with other useEffects:
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.async = true;
    script.setAttribute('data-client-key', process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '');
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
        const response = await fetch(
          `${apiUrl}/api/v1/campaign/conservations/${campaignId}`
        );
        const json = await response.json();
        console.log("Campaign Detail Response:", json);
        
        if (json.data) {
          setCampaign(json.data);
        } else if (json.campaignId) {
          setCampaign(json);
        }
      } catch (error) {
        console.error("Gagal mengambil detail kampanye:", error);
      } finally {
        setLoading(false);
      }
    };

    if (campaignId) {
      fetchCampaign();
    }
  }, [campaignId]);

  const progressPercentage = () => {
    if (!campaign) return 0;
    return campaign.targetAmount > 0
      ? (campaign.collectedAmount / campaign.targetAmount) * 100
      : 0;
  };

  const handleDonate = async () => {
    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      alert('Masukkan jumlah donasi yang valid');
      return;
    }

    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
      
      // Get auth token from localStorage
      const token = getCookie("belibiji_token"); 
      if (!token) {
        alert('Silakan login terlebih dahulu untuk melakukan donasi');
        router.push('/auth/login');
        return;
      }

      // Create donation
      const response = await fetch(`${apiUrl}/api/v1/campaign/donations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          campaignId: campaignId,
          amount: parseFloat(donationAmount),
          message: donationMessage.trim()
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        alert(result.message || 'Gagal membuat donasi');
        return;
      }

      const snapToken = result.payment?.token;

      if (snapToken && window.snap) {
        window.snap.pay(snapToken, {
          onSuccess: (res: any) => {
            router.push(`/order/finish?order_id=${res.order_id}&transaction_status=${res.transaction_status}&transaction_id=${res.transaction_id}&payment_type=${res.payment_type}`);
          },
          onPending: (res: any) => {
            router.push(`/order/finish?order_id=${res.order_id}&transaction_status=${res.transaction_status}&transaction_id=${res.transaction_id}&payment_type=${res.payment_type}`);
          },
          onError: (res: any) => {
            router.push(`/order/finish?order_id=${res.order_id}&transaction_status=failed&payment_type=${res.payment_type}`);
          },
          onClose: () => {
            // user closed without paying
          }
        });
      } else {
        alert('Gagal memuat halaman pembayaran');
      }
    } catch (error) {
      console.error("Gagal melakukan donasi:", error);
      alert('Donasi gagal, silakan coba lagi');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20">
          <div className="text-center text-gray-500">Memuat kampanye...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20">
          <div className="text-center text-gray-500">Kampanye tidak ditemukan</div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-green-50 dark:bg-gray-900 min-h-screen font-sans transition-colors">
      <Header />

      <main className="px-5 py-10 max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-6 px-4 py-2 text-green-600 dark:text-green-400 font-semibold hover:text-green-700 dark:hover:text-green-300 transition"
        >
          ← Kembali
        </button>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Column - Campaign Info */}
          <div className="lg:col-span-2">
            {/* image_url */}
            <div className="rounded-3xl overflow-hidden bg-gray-200 dark:bg-gray-700 mb-6 h-96 transition-colors">
              {campaign.image_url ? (
                <img
                  src={campaign.image_url}
                  alt={campaign.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                  <span className="text-white text-8xl">🌱</span>
                </div>
              )}
            </div>

            {/* Campaign Title */}
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {campaign.title}
            </h1>
            {campaign.activityFocus && <p className="text-green-700 dark:text-green-400 mb-3">Fokus: {campaign.activityFocus}</p>}
            {campaign.summary && <p className="text-gray-700 dark:text-gray-300 mb-6">{campaign.summary}</p>}

            {/* Category Badge */}
            {campaign.category && (
              <div className="mb-4">
                <span className="inline-block px-4 py-2 bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-400 rounded-full text-sm font-semibold">
                  {campaign.category}
                </span>
              </div>
            )}

            {/* Organizer */}
            {campaign.organizer && (
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                <span className="font-semibold text-gray-900 dark:text-white">Penyelenggara:</span> {campaign.organizer}
              </p>
            )}

            {/* Description */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 mb-6 transition-colors">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Tentang Kampanye</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {campaign.description}
              </p>
            </div>

            {campaign.updates && campaign.updates.length > 0 && (
              <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Perkembangan Kampanye</h2>
                {campaign.updates.map((update) => <article key={update.updateId} className="mb-5 last:mb-0">
                  <h3 className="font-bold text-gray-900 dark:text-white">{update.title}</h3>
                  <time className="text-sm text-gray-600 dark:text-gray-400" dateTime={update.publishedAt}>{new Date(update.publishedAt).toLocaleDateString('id-ID')}</time>
                  <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 mt-2">{update.content}</p>
                </article>)}
              </section>
            )}

            {/* Donation Activity */}
            {donations.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 transition-colors">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Aktivitas Donasi</h2>
                <div className="space-y-4">
                  {donations.map((donation) => (
                    <div key={donation.donationId} className="border-b dark:border-gray-700 pb-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{donation.userName}</p>
                          {donation.message && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{donation.message}</p>
                          )}
                        </div>
                        <p className="font-bold text-green-600 dark:text-green-400">
                          Rp {donation.amount?.toLocaleString('id-ID') || '0'}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        {new Date(donation.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Donation Box */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-lg sticky top-20 transition-colors">
              {/* Progress */}
              <div className="mb-6">
                <div className="mb-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Target Terkumpul</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">
                    Rp {campaign.collectedAmount?.toLocaleString('id-ID') || '0'}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                    dari Rp {campaign.targetAmount?.toLocaleString('id-ID') || '0'}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(progressPercentage(), 100)}%`,
                    }}
                  />
                </div>
                <p className="text-sm text-green-600 dark:text-green-400 font-semibold mt-2">
                  {Math.min(progressPercentage(), 100).toFixed(0)}% Terkumpul
                </p>
              </div>

              {/* Donation Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Jumlah Donasi (Rp)
                  </label>
                  <input
                    type="number"
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    placeholder="Masukkan jumlah donasi"
                    className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 bg-transparent rounded-lg outline-none focus:border-green-500 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Pesan (Opsional)
                  </label>
                  <textarea
                    value={donationMessage}
                    onChange={(e) => setDonationMessage(e.target.value)}
                    placeholder="Tulis pesan atau doa Anda"
                    rows={3}
                    maxLength={500}
                    className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 bg-transparent rounded-lg outline-none focus:border-green-500 text-gray-900 dark:text-white resize-none"
                  />
                </div>

                {/* Preset Amounts */}
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Jumlah Preset</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[10000, 25000, 50000, 100000].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setDonationAmount(amount.toString())}
                        className="px-3 py-2 border-2 border-green-500 text-green-600 dark:text-green-400 rounded-lg font-semibold hover:bg-green-50 dark:hover:bg-green-900/50 transition text-sm"
                      >
                        Rp {(amount / 1000).toFixed(0)}K
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleDonate}
                  disabled={isSubmitting}
                  className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:shadow-lg transition duration-200 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Memproses...' : 'Donasi Sekarang'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
