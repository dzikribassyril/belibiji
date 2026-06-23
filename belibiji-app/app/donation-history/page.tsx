"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import { getCookie } from '@/lib/cookies';
import { getUser,type AuthUser } from '@/lib/api';

interface Donation {
  donationId: string;
  campaignId: string;
  userId: string;
  amount: number;
  paymentStatus: string;
  paymentMethod: string;
  paymentDate?: string;
  transactionReference?: string;
  createdAt: string;
  campaign?: {
    campaignId: string;
    title: string;
    image_url?: string;
  };
}

type PaymentStatus = 'paid' | 'pending' | 'failed' | 'cancelled' | 'expired';

const STATUS_CONFIG: Record<PaymentStatus, { color: string; label: string; icon: string }> = {
  paid: { color: 'bg-green-100 text-green-800', label: 'Terbayar', icon: '✓' },
  pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Menunggu', icon: '⏳' },
  failed: { color: 'bg-red-100 text-red-800', label: 'Gagal', icon: '✕' },
  cancelled: { color: 'bg-gray-100 text-gray-800', label: 'Dibatalkan', icon: '✕' },
  expired: { color: 'bg-orange-100 text-orange-800', label: 'Expired', icon: '⏱' },
};
declare global {
  interface Window {
    snap: {
      pay: (token: string, options: any) => void;
    };
  }
}

export default function DonationHistory() {
  const router = useRouter();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<PaymentStatus | 'all'>('all');
  const [user, setUser] = useState<AuthUser | null>(null);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

  // Add this useEffect inside the component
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
    // Get user from localStorage (client-side only)
    const currentUser = getUser();
    setUser(currentUser);

    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
  }, [router]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const fetchDonations = async () => {
      try {
        const token = getCookie('belibiji_token');
        if (!token) {
          router.push('/auth/login');
          return;
        }

        // Fetch donations - this assumes an endpoint exists or we'll need to create one
        // For now, trying the admin endpoint with user context
        const response = await fetch(
          `${apiBaseUrl}/api/v1/campaign/donations/user`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          console.error('Failed to fetch donations:', response.status);
          setDonations([]);
          return;
        }

        const result = await response.json();
        console.log('Donations:', result);

        if (result.data && Array.isArray(result.data)) {
          setDonations(result.data);
        }
      } catch (error) {
        console.error('Error fetching donations:', error);
        setDonations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, [user, router, apiBaseUrl]);

  const filteredDonations = selectedFilter === 'all'
    ? donations
    : donations.filter(d => d.paymentStatus === selectedFilter);

  const handleRetryPayment = async (donationId: string) => {
    try {
      const token = getCookie('belibiji_token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch(
        `${apiBaseUrl}/api/v1/campaign/donations/${donationId}/retry-payment`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const result = await response.json();
      
      if (!response.ok) {
        alert(result.message || 'Gagal melakukan retry pembayaran');
        return;
      }

      const snapToken = result.data?.token;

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
            // user closed popup without paying, do nothing
          }
        });
      } else {
        alert('Gagal memuat halaman pembayaran');
      }
    } catch (error) {
      console.error('Error retrying payment:', error);
      alert('Gagal melakukan retry pembayaran');
    }
  };

  const handleCancelDonation = async (donationId: string) => {
    if (!confirm('Apakah Anda yakin ingin membatalkan donasi ini?')) {
      return;
    }

    try {
      const token = getCookie('belibiji_token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch(
        `${apiBaseUrl}/api/v1/campaign/donations/${donationId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const result = await response.json();
      
      if (!response.ok) {
        alert(result.message || 'Gagal membatalkan donasi');
        return;
      }

      // Update local state
      setDonations(donations.map(d => 
        d.donationId === donationId 
          ? { ...d, paymentStatus: 'cancelled' }
          : d
      ));

      alert('Donasi berhasil dibatalkan');
    } catch (error) {
      console.error('Error cancelling donation:', error);
      alert('Gagal membatalkan donasi');
    }
  };

  if (loading) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20 max-w-7xl mx-auto">
          <div className="text-center text-gray-500">Memuat riwayat donasi...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20 max-w-7xl mx-auto">
          <div className="text-center text-gray-500">Silakan login untuk melihat riwayat donasi</div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      <main className="px-5 py-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📋 Riwayat Donasi</h1>
          <p className="text-gray-600">Kelola dan pantau semua donasi Anda</p>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-2xl p-4 mb-6 shadow-sm overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition ${
                selectedFilter === 'all'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Semua ({donations.length})
            </button>
            {Object.entries(STATUS_CONFIG).map(([status, config]) => {
              const count = donations.filter(d => d.paymentStatus === status).length;
              return (
                <button
                  key={status}
                  onClick={() => setSelectedFilter(status as PaymentStatus)}
                  className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition ${
                    selectedFilter === status
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {config.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Donations List */}
        {filteredDonations.length > 0 ? (
          <div className="space-y-4">
            {filteredDonations.map((donation) => {
              const statusConfig = STATUS_CONFIG[donation.paymentStatus as PaymentStatus] || STATUS_CONFIG.pending;
              return (
                <div
                  key={donation.donationId}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    {/* Campaign Info */}
                    <div className="md:col-span-2">
                      <h3 className="font-bold text-gray-900 mb-2">Kampanye Donasi</h3>
                      <p className="text-gray-700 font-semibold">{donation.campaign?.title || 'Unknown Campaign'}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(donation.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>

                    {/* Amount */}
                    <div>
                      <h3 className="font-bold text-gray-900 mb-2">Jumlah</h3>
                      <p className="text-2xl font-bold text-green-600">
                        Rp {Number(donation.amount).toLocaleString('id-ID')}
                      </p>
                    </div>

                    {/* Status */}
                    <div>
                      <h3 className="font-bold text-gray-900 mb-2">Status</h3>
                      <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${statusConfig.color}`}>
                        {statusConfig.icon} {statusConfig.label}
                      </span>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Metode Pembayaran</p>
                        <p className="font-semibold text-gray-900 capitalize">{donation.paymentMethod}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Referensi Transaksi</p>
                        <p className="font-mono text-gray-700 text-xs">{donation.transactionReference || '-'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Tanggal Pembayaran</p>
                        <p className="font-semibold text-gray-900">
                          {donation.paymentDate 
                            ? new Date(donation.paymentDate).toLocaleDateString('id-ID')
                            : '-'
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex gap-2">
                    {donation.paymentStatus === 'pending' && (
                      <button
                        onClick={() => handleRetryPayment(donation.donationId)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition text-sm"
                      >
                        Lanjutkan Pembayaran
                      </button>
                    )}
                    {donation.paymentStatus === 'pending' && (
                      <button
                        onClick={() => handleCancelDonation(donation.donationId)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition text-sm"
                      >
                        Batalkan
                      </button>
                    )}
                    {['expired', 'failed'].includes(donation.paymentStatus) && (
                      <button
                        onClick={() => handleRetryPayment(donation.donationId)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition text-sm"
                      >
                        Coba Lagi
                      </button>
                    )}
                    <button
                      onClick={() => router.push(`/campaign/${donation.campaignId}`)}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition text-sm"
                    >
                      Lihat Kampanye
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <div className="text-5xl mb-4">💝</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Belum Ada Donasi</h2>
            <p className="text-gray-600 mb-6">Anda belum melakukan donasi. Mulai berkontribusi sekarang!</p>
            <button
              onClick={() => router.push('/campaign')}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:shadow-lg transition"
            >
              Lihat Kampanye Tersedia
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
