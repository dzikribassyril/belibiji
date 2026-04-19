"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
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

const STATUS_CONFIG: Record<OrderStatus, { color: string; label: string; icon: string }> = {
  pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Menunggu Bayar', icon: '⏳' },
  paid: { color: 'bg-green-100 text-green-800', label: 'Terbayar', icon: '✓' },
  failed: { color: 'bg-red-100 text-red-800', label: 'Gagal', icon: '✕' },
  cancelled: { color: 'bg-gray-100 text-gray-800', label: 'Dibatalkan', icon: '✕' },
  expired: { color: 'bg-orange-100 text-orange-800', label: 'Expired', icon: '⏱' },
};

export default function OrderDetail() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.order_id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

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
    if (!user || !orderId) {
      return;
    }

    const fetchOrder = async () => {
      try {
        const token = getCookie('belibiji_token');
        if (!token) {
          router.push('/auth/login');
          return;
        }

        const response = await fetch(
          `${apiBaseUrl}/api/v1/order/${orderId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          console.error('Failed to fetch order:', response.status);
          return;
        }

        const result = await response.json();
        console.log('Order:', result);

        if (result.data) {
          setOrder(result.data);
        }
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [user, orderId, router, apiBaseUrl]);

  const handleRetryPayment = async () => {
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

      // Redirect to payment
      if (result.data?.redirect_url) {
        window.location.href = result.data.redirect_url;
      }
    } catch (error) {
      console.error('Error retrying payment:', error);
      alert('Gagal melanjutkan pembayaran');
    }
  };

  const handleCancelOrder = async () => {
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

      // Update order status
      if (order) {
        setOrder({
          ...order,
          payment: { ...order.payment!, paymentStatus: 'cancelled' }
        });
      }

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
          <div className="text-center text-gray-500">Memuat detail pesanan...</div>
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
          <div className="text-center text-gray-500">Silakan login untuk melihat detail pesanan</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-green-50 min-h-screen font-sans">
        <Header />
        <main className="px-5 py-20 max-w-7xl mx-auto">
          <div className="text-center">
            <div className="text-5xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Pesanan Tidak Ditemukan</h2>
            <p className="text-gray-600 mb-6">Pesanan yang Anda cari tidak ada</p>
            <button
              onClick={() => router.push('/order/order-history')}
              className="px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition"
            >
              Kembali ke Riwayat Pesanan
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[(order.payment?.paymentStatus || 'pending') as OrderStatus];
  const items = order.orderItems || [];
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="bg-green-50 min-h-screen font-sans">
      <Header />

      <main className="px-5 py-10 max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.push('/order/order-history')}
          className="mb-8 text-green-600 font-semibold hover:text-green-700 flex items-center gap-2"
        >
          ← Kembali ke Riwayat Pesanan
        </button>

        {/* Order Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Pesanan #{order.orderId.substring(0, 8)}</h1>
              <p className="text-gray-600 mt-1">
                {new Date(order.createdAt).toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <span className={`px-6 py-3 rounded-full text-lg font-bold ${statusConfig.color}`}>
              {statusConfig.icon} {statusConfig.label}
            </span>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Produk yang Dipesan</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.orderItemId} className="flex gap-4 pb-4 border-b border-gray-200 last:border-0">
                {item.product.imageUrl && (
                  <div className="relative w-24 h-24 flex-shrink-0">
                    <Image
                      src={item.product.imageUrl}
                      alt={item.product.productName}
                      fill
                      className="object-cover rounded-lg"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-lg">{item.product.productName}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {item.product.supplier?.farmName || 'Supplier'}
                  </p>
                  <div className="flex justify-between items-end mt-3">
                    <div>
                      <p className="text-sm text-gray-500">Jumlah: {item.quantity}</p>
                      <p className="text-sm text-gray-500">
                        Rp {Number(item.price).toLocaleString('id-ID')} / item
                      </p>
                    </div>
                    <p className="text-lg font-bold text-green-600">
                      Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ringkasan Pesanan</h2>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal ({items.length} item)</span>
              <span>Rp {subtotal.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Biaya Pengiriman</span>
              <span>Rp {Number(order.shippingCost).toLocaleString('id-ID')}</span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between text-2xl font-bold text-green-600">
              <span>Total</span>
              <span>Rp {Number(order.totalPrice).toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Alamat Pengiriman</h2>
          <p className="text-gray-700 whitespace-pre-line text-lg">
            {order.shippingAddress}
          </p>
        </div>

        {/* Payment Information */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Informasi Pembayaran</h2>
          <div className="space-y-3 text-gray-700">
            <div className="flex justify-between">
              <span className="font-semibold">Metode Pembayaran:</span>
              <span className="capitalize">{order.payment?.paymentMethod || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Status Pembayaran:</span>
              <span className={`px-4 py-2 rounded-full font-bold ${statusConfig.color}`}>
                {statusConfig.label}
              </span>
            </div>
            {order.payment?.transactionReference && (
              <div className="flex justify-between">
                <span className="font-semibold">Referensi Transaksi:</span>
                <span className="font-mono">{order.payment.transactionReference}</span>
              </div>
            )}
            {order.payment?.paymentDate && (
              <div className="flex justify-between">
                <span className="font-semibold">Tanggal Pembayaran:</span>
                <span>{new Date(order.payment.paymentDate).toLocaleDateString('id-ID')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex gap-4 flex-wrap">
            {order.payment?.paymentStatus === 'pending' && (
              <>
                <button
                  onClick={handleRetryPayment}
                  className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition"
                >
                  Lanjutkan Pembayaran
                </button>
                <button
                  onClick={handleCancelOrder}
                  className="px-6 py-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 transition"
                >
                  Batalkan Pesanan
                </button>
              </>
            )}
            {['expired', 'failed'].includes(order.payment?.paymentStatus || '') && (
              <button
                onClick={handleRetryPayment}
                className="px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition"
              >
                Coba Lagi
              </button>
            )}
            <button
              onClick={() => router.push('/order/order-history')}
              className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 transition"
            >
              Kembali
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
