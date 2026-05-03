'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';
type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

interface OrderItem { orderItemId: string; quantity: number; price: number; product: { productName: string }; }
interface Order {
  orderId: string;
  customer: { name: string; email: string };
  totalPrice: number; shippingAddress: string; shippingCost: number;
  orderStatus: OrderStatus; createdAt: string;
  orderItems?: OrderItem[];
  payment?: { paymentStatus: string; paymentMethod: string };
}

export default function AdminOrdersPage() {
  const [orders, setOrders]   = useState<Order[]>([]);
  const [filtered, setFiltered] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [statusModal, setStatusModal] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('confirmed');
  const [saving, setSaving]   = useState(false);
  const [toast, setToast]     = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const authH = () => ({ Authorization: `Bearer ${getToken()}` });
  const showToast = (type: 'success' | 'error', msg: string) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3500); };

  const load = () => {
    setLoading(true);
    fetch(`${API}/api/v1/order`, { headers: authH() }).then(r => r.json()).then(d => { const a = d.data ?? []; setOrders(a); setFiltered(a); }).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  useEffect(() => {
    let r = orders;
    if (search) { const q = search.toLowerCase(); r = r.filter(o => o.customer?.name?.toLowerCase().includes(q) || o.customer?.email?.toLowerCase().includes(q) || o.orderId.toLowerCase().includes(q)); }
    if (statusFilter) r = r.filter(o => o.orderStatus === statusFilter);
    setFiltered(r);
  }, [search, statusFilter, orders]);

  const handleUpdateStatus = async () => {
    if (!statusModal) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/v1/order/${statusModal.orderId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: JSON.stringify({ orderStatus: newStatus }) });
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', 'Status pesanan berhasil diperbarui.'); setStatusModal(null); load();
    } catch (e: unknown) { showToast('error', e instanceof Error ? e.message : 'Gagal.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (orderId: string) => {
    if (!confirm('Yakin ingin menghapus pesanan ini?')) return;
    try {
      const res = await fetch(`${API}/api/v1/order/${orderId}`, { method: 'DELETE', headers: authH() });
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', 'Pesanan berhasil dihapus.'); load();
    } catch (e: unknown) { showToast('error', e instanceof Error ? e.message : 'Gagal.'); }
  };

  const fmt = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
  const counts = STATUSES.reduce((a, s) => { a[s] = orders.filter(o => o.orderStatus === s).length; return a; }, {} as Record<string, number>);
  const inputCls = "w-full px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400";
  const labelCls = "block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1";

  return (
    <>
      <p className="text-sm text-gray-400 mb-5">Pantau dan kelola semua pesanan pelanggan di platform BeliBiji.</p>

      {toast && <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold border ${toast.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}>{toast.msg}</div>}

      {/* Status pills */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {STATUSES.map(s => (
          <button key={s} onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${statusFilter === s ? 'bg-green-100 text-green-700 border-green-300' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}>
            {s} <span className="font-black">({counts[s] ?? 0})</span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-black text-green-900 text-sm">📦 Manajemen Pesanan</h2>
          <span className="text-xs text-gray-400">{filtered.length} pesanan</span>
        </div>
        <div className="flex gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 flex-wrap">
          <input 
            className="flex-1 min-w-44 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 placeholder-slate-400" 
            placeholder="Cari pelanggan atau ID pesanan..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
          <select 
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white text-slate-900 cursor-pointer" 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">Semua Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center"><div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-2" /><p className="text-gray-400 text-xs">Memuat pesanan...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  {['ID', 'Pelanggan', 'Total', 'Status', 'Pembayaran', 'Tanggal', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-16 text-center text-gray-400"><div className="text-3xl mb-2">📦</div>Tidak ada pesanan ditemukan.</td></tr>
                ) : filtered.map((o, i) => (
                  <tr key={o.orderId} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{i + 1}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400">{o.orderId.slice(0, 8)}...</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-xs text-slate-900">{o.customer?.name ?? '—'}</div>
                      <div className="font-mono text-[11px] text-slate-500">{o.customer?.email}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-xs text-green-800">{fmt(Number(o.totalPrice))}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.orderStatus} /></td>
                    <td className="px-4 py-3">{o.payment ? <StatusBadge status={o.payment.paymentStatus} /> : <span className="text-gray-300 font-mono text-xs">—</span>}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => setDetailOrder(o)} className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50">Detail</button>
                        <button onClick={() => { setStatusModal(o); setNewStatus(o.orderStatus); }} className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold hover:bg-blue-200">✏️</button>
                        <button onClick={() => handleDelete(o.orderId)} className="px-2.5 py-1 rounded-lg bg-red-100 text-red-600 text-xs font-bold hover:bg-red-200">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal open={!!detailOrder} onClose={() => setDetailOrder(null)} title="Detail Pesanan" maxWidth="max-w-2xl">
        {detailOrder && (
          <div className="space-y-2.5">
            {[
              { label: 'ID Pesanan', value: <span className="font-mono text-xs">{detailOrder.orderId}</span> },
              { label: 'Pelanggan', value: `${detailOrder.customer?.name ?? '—'} (${detailOrder.customer?.email ?? ''})` },
              { label: 'Alamat Pengiriman', value: detailOrder.shippingAddress },
              { label: 'Ongkir', value: fmt(Number(detailOrder.shippingCost)) },
              { label: 'Total', value: <strong>{fmt(Number(detailOrder.totalPrice))}</strong> },
              { label: 'Status Pesanan', value: <StatusBadge status={detailOrder.orderStatus} /> },
              { label: 'Status Pembayaran', value: detailOrder.payment ? <StatusBadge status={detailOrder.payment.paymentStatus} /> : '—' },
            ].map(row => (
              <div key={row.label} className="flex gap-3 items-start">
                <span className="w-36 flex-shrink-0 text-[11px] font-bold text-gray-400 uppercase tracking-wider pt-0.5">{row.label}</span>
                <span className="text-sm text-gray-700">{row.value}</span>
              </div>
            ))}
            {detailOrder.orderItems && detailOrder.orderItems.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">Item Pesanan</p>
                <table className="w-full text-xs">
                  <thead><tr className="bg-gray-50"><th className="px-3 py-2 text-left font-bold text-gray-500">Produk</th><th className="px-3 py-2 text-left font-bold text-gray-500">Qty</th><th className="px-3 py-2 text-left font-bold text-gray-500">Harga</th></tr></thead>
                  <tbody>{detailOrder.orderItems.map(item => <tr key={item.orderItemId} className="border-t border-gray-50"><td className="px-3 py-2">{item.product?.productName ?? '—'}</td><td className="px-3 py-2">{item.quantity}</td><td className="px-3 py-2">{fmt(Number(item.price))}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Status Update Modal */}
      <Modal open={!!statusModal} onClose={() => setStatusModal(null)} title="Update Status Pesanan" maxWidth="max-w-sm">
        {statusModal && (
          <div>
            <p className="text-xs text-gray-400 mb-4">Pesanan dari <strong className="text-gray-700">{statusModal.customer?.name}</strong></p>
            <div className="mb-4"><label className={labelCls}>Status Baru</label><select className={inputCls} value={newStatus} onChange={e => setNewStatus(e.target.value as OrderStatus)}>{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setStatusModal(null)} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={handleUpdateStatus} disabled={saving} className="px-4 py-2 rounded-xl bg-green-500 text-white text-sm font-bold hover:bg-green-600 disabled:opacity-50">{saving ? 'Menyimpan...' : 'Perbarui Status'}</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
