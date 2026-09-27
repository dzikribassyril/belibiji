"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/app/components/Footer';
import Header from '@/app/components/Header';
import { getCookie } from '@/lib/cookies';
import { getUser, type AuthUser } from '@/lib/api';

interface OrderItem {
  orderItemId: string;
  quantity: number;
  price: number;
  product: {
    productId: string;
    productName: string;
    imageUrl?: string;
    supplier?: {
      farmName: string;
    };
  };
}

interface Order {
  orderId: string;
  customerId: string;
  totalPrice: number;
  shippingAddress: string;
  shippingCost: number;
  orderStatus: string;
  createdAt: string;
  orderItems?: OrderItem[];
  payment?: {
    paymentId: string;
    paymentMethod: string;
    paymentStatus: string;
    transactionReference?: string;
    paymentDate?: string;
  };
  customer?: {
    name: string;
    email: string;
  };
}

type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'expired';
type OrderStage = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

const STATUS_CONFIG: Record<OrderStatus, { color: string; label: string; icon: string }> = {
  pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Menunggu Bayar', icon: '⏳' },
  paid: { color: 'bg-green-100 text-green-800', label: 'Terbayar', icon: '✓' },
  failed: { color: 'bg-red-100 text-red-800', label: 'Gagal', icon: '✕' },
  cancelled: { color: 'bg-gray-100 text-gray-800', label: 'Dibatalkan', icon: '✕' },
  expired: { color: 'bg-orange-100 text-orange-800', label: 'Expired', icon: '⏱' },
};

const ORDER_STAGE_CONFIG: Record<OrderStage, { color: string; label: string; icon: string }> = {
  pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Menunggu Konfirmasi', icon: '⏳' },
  confirmed: { color: 'bg-blue-100 text-blue-800', label: 'Dikonfirmasi', icon: '✓' },
  processing: { color: 'bg-purple-100 text-purple-800', label: 'Diproses', icon: '📦' },
  shipped: { color: 'bg-indigo-100 text-indigo-800', label: 'Dalam Pengiriman', icon: '🚚' },
  delivered: { color: 'bg-green-100 text-green-800', label: 'Terkirim', icon: '✓' },
  cancelled: { color: 'bg-gray-100 text-gray-800', label: 'Dibatalkan', icon: '✕' },
};
declare global {
  interface Window {
    snap: {
      pay: (token: string, options: any) => void;
    };
  }
}
export default function OrderHistory() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<OrderStatus | 'all'>('all');
  const [user, setUser] = useState<AuthUser | null>(null);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
  // Add this declare at the top of the file
  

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

    const fetchOrders = async () => {
      try {
        const token = getCookie('belibiji_token');
        if (!token) {
          router.push('/auth/login');
          return;
        }

        // Fetch orders from customer endpoint
        const response = await fetch(
          `${apiBaseUrl}/api/v1/order/customer/${user.id}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          console.error('Failed to fetch orders:', response.status);
          setOrders([]);
          return;
        }

        const result = await response.json();
        console.log('Orders:', result);

        if (result.data && Array.isArray(result.data)) {
          setOrders(result.data);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, router, apiBaseUrl]);

  const filteredOrders = selectedFilter === 'all'
    ? orders
    : orders.filter(o => o.payment?.paymentStatus === selectedFilter);

  const handleRetryPayment = async (orderId: string) => {
    try {
      const token = getCookie('belibiji_token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch(
        `${apiBaseUrl}/api/v1/order/${orderId}/payment-token`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || 'Gagal melanjutkan pembayaran');
        return;
      }

      const snapToken = result.data?.token;

      if (snapToken && window.snap) {
        window.snap.pay(snapToken, {
          onSuccess: (res: any) => {
            router.push(`/finish?order_id=${res.order_id}&transaction_status=${res.transaction_status}&transaction_id=${res.transaction_id}&payment_type=${res.payment_type}`);
          },
          onPending: (res: any) => {
            router.push(`/finish?order_id=${res.order_id}&transaction_status=${res.transaction_status}&transaction_id=${res.transaction_id}&payment_type=${res.payment_type}`);
          },
          onError: (res: any) => {
            router.push(`/finish?order_id=${res.order_id}&transaction_status=failed&payment_type=${res.payment_type}`);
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
      alert('Gagal melanjutkan pembayaran');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) {
      return;
    }

    try {
      const token = getCookie('belibiji_token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch(
        `${apiBaseUrl}/api/v1/order/${orderId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const result = await response.json();
      
      if (!response.ok) {
        alert(result.message || 'Gagal membatalkan pesanan');
        return;
      }

      // Update local state
      setOrders(orders.map(o => 
        o.orderId === orderId 
          ? { ...o, payment: { ...o.payment!, paymentStatus: 'cancelled' } }
          : o
      ));

      alert('Pesanan berhasil dibatalkan');
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Gagal membatalkan pesanan');
    }
  };

  if (loading) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20 max-w-7xl mx-auto">
          <div className="text-center text-gray-500">Memuat riwayat pesanan...</div>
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
          <div className="text-center text-gray-500">Silakan login untuk melihat riwayat pesanan</div>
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📦 Riwayat Pesanan</h1>
          <p className="text-gray-600">Kelola dan pantau semua pesanan Anda</p>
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
              Semua ({orders.length})
            </button>
            {Object.entries(STATUS_CONFIG).map(([status, config]) => {
              const count = orders.filter(o => o.payment?.paymentStatus === status).length;
              return (
                <button
                  key={status}
                  onClick={() => setSelectedFilter(status as OrderStatus)}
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

        {/* Orders List */}
        {filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusConfig = STATUS_CONFIG[(order.payment?.paymentStatus || 'pending') as OrderStatus];
              const itemCount = order.orderItems?.length || 0;
              
              return (
                <div
                  key={order.orderId}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center mb-4">
                    {/* Order ID & Items */}
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">No. Pesanan</h3>
                      <p className="text-sm font-mono text-gray-700">{order.orderId.substring(0, 12)}...</p>
                      <p className="text-xs text-gray-500 mt-1">{itemCount} item</p>
                    </div>

                    {/* Date */}
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">Tanggal Pesanan</h3>
                      <p className="text-gray-700 font-semibold">
                        {new Date(order.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>

                    {/* Total Price */}
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">Total</h3>
                      <p className="text-2xl font-bold text-green-600">
                        Rp {Number(order.totalPrice).toLocaleString('id-ID')}
                      </p>
                    </div>

                    {/* Status */}
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">Status</h3>
                      <div className="flex flex-col gap-2">
                        {order.payment?.paymentStatus === 'paid' ? (
                          <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${ORDER_STAGE_CONFIG[(order.orderStatus || 'pending') as OrderStage].color}`}>
                            {ORDER_STAGE_CONFIG[(order.orderStatus || 'pending') as OrderStage].icon} {ORDER_STAGE_CONFIG[(order.orderStatus || 'pending') as OrderStage].label}
                          </span>
                        ) : (
                          <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${statusConfig.color}`}>
                            {statusConfig.icon} {statusConfig.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Items Preview */}
                  {order.orderItems && order.orderItems.length > 0 && (
                    <div className="mb-4 pt-4 border-t border-gray-200">
                      <div className="flex gap-3 flex-wrap">
                        {order.orderItems.slice(0, 3).map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm">
                            <span className="font-semibold text-gray-700">{item.product.productName}</span>
                            <span className="text-gray-500">({item.quantity}x)</span>
                            {idx < order.orderItems!.length - 1 && <span className="text-gray-300">•</span>}
                          </div>
                        ))}
                        {order.orderItems.length > 3 && (
                          <span className="text-gray-500 text-sm">+{order.orderItems.length - 3} item lagi</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Payment Details */}
                  <div className="mb-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Metode Pembayaran</p>
                        <p className="font-semibold text-gray-900 capitalize">{order.payment?.paymentMethod || '-'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Referensi Transaksi</p>
                        <p className="font-mono text-gray-700 text-xs">{order.payment?.transactionReference || '-'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Alamat Pengiriman</p>
                        <p className="font-semibold text-gray-900 text-xs line-clamp-2">{order.shippingAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    {order.payment?.paymentStatus === 'pending' && (
                      <>
                        <button
                          onClick={() => handleRetryPayment(order.orderId)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition text-sm"
                        >
                          Lanjutkan Pembayaran
                        </button>
                        <button
                          onClick={() => handleCancelOrder(order.orderId)}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition text-sm"
                        >
                          Batalkan
                        </button>
                      </>
                    )}
                    {['expired', 'failed'].includes(order.payment?.paymentStatus || '') && (
                      <button
                        onClick={() => handleRetryPayment(order.orderId)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition text-sm"
                      >
                        Coba Lagi
                      </button>
                    )}
                    <button
                      onClick={() => router.push(`/order/${order.orderId}`)}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition text-sm"
                    >
                      Lihat Detail
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <div className="text-5xl mb-4">📦</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Belum Ada Pesanan</h2>
            <p className="text-gray-600 mb-6">Anda belum melakukan pembelian. Mulai belanja sekarang!</p>
            <button
              onClick={() => router.push('/marketplace')}
              className="px-6 py-3 bg-gradient-to-r from-yellow-400 to-green-500 text-white font-bold rounded-lg hover:shadow-lg transition"
            >
              Mulai Belanja
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
