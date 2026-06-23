'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api/auth';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ConfirmDialog from '@/app/components/ConfirmDialog';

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
  const [orders, setOrders] = useState<Order[]>([]);
  const [filtered, setFiltered] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [statusModal, setStatusModal] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('confirmed');
  const [saving, setSaving] = useState(false);
  const [delConfirm, setDelConfirm] = useState<Order | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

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

  const handleDelete = async () => {
    if (!delConfirm) return;
    try {
      const res = await fetch(`${API}/api/v1/order/${delConfirm.orderId}`, { method: 'DELETE', headers: authH() });
      if (!res.ok) throw new Error((await res.json()).message);
      showToast('success', 'Pesanan berhasil dihapus.'); setDelConfirm(null); load();
    } catch (e: unknown) { showToast('error', e instanceof Error ? e.message : 'Gagal.'); }
  };

  const fmt = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
  const counts = STATUSES.reduce((a, s) => { a[s] = orders.filter(o => o.orderStatus === s).length; return a; }, {} as Record<string, number>);
  const inputCls = "w-full px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400";
  const labelCls = "block text-xs font-black text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <>
      <p className="text-sm text-gray-400 mb-6 font-medium">Pantau dan kelola semua pesanan pelanggan di platform BeliBiji.</p>

      {toast && <div className={`mb-5 px-5 py-4 rounded-xl text-sm font-bold border animate-in slide-in-from-top-2 duration-300 ${toast.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800'}`}>{toast.msg}</div>}

      {/* Status pills */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {STATUSES.map(s => (
          <button key={s} onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${statusFilter === s ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-gray-300 dark:hover:border-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}>
            {s} <span className="font-black ml-1">({counts[s] ?? 0})</span>
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-black text-green-900 dark:text-green-400 text-lg">Manajemen Pesanan</h2>
          <span className="text-sm text-gray-400 dark:text-gray-500 font-bold bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-xl">{filtered.length} pesanan</span>
        </div>
        <div className="flex gap-3 px-6 py-4 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-gray-700 flex-wrap">
          <input
            className="flex-1 min-w-56 px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400"
            placeholder="Cari pelanggan atau ID pesanan..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2.5 text-sm border border-slate-300 dark:border-gray-600 rounded-xl outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-700 text-slate-900 dark:text-white cursor-pointer font-bold"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">Semua Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center"><div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto mb-3" /><p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Memuat pesanan...</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-left">
                  {['#', 'ID', 'Pelanggan', 'Total', 'Status', 'Pembayaran', 'Tanggal', 'Aksi'].map(h => (
                    <th key={h} className="px-6 py-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="py-24 text-center text-gray-400 dark:text-gray-500">
                    <div className="text-4xl mb-3">📦</div>
                    <p className="text-lg font-bold">Tidak ada pesanan ditemukan.</p>
                  </td></tr>
                ) : filtered.map((o, i) => (
                  <tr key={o.orderId} className="border-t border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-sm">{i + 1}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400 dark:text-slate-500">{o.orderId.slice(0, 8)}...</td>
                    <td className="px-6 py-4">
                      <div className="font-black text-sm text-slate-900 dark:text-white">{o.customer?.name ?? '—'}</div>
                      <div className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-0.5">{o.customer?.email}</div>
                    </td>
                    <td className="px-6 py-4 font-black text-sm text-green-700 dark:text-green-400">{fmt(Number(o.totalPrice))}</td>
                    <td className="px-6 py-4"><StatusBadge status={o.orderStatus} /></td>
                    <td className="px-6 py-4">{o.payment ? <StatusBadge status={o.payment.paymentStatus} /> : <span className="text-gray-300 dark:text-gray-600 font-mono text-xs">—</span>}</td>
                    <td className="px-6 py-4 font-mono text-sm text-slate-400 dark:text-slate-500">{new Date(o.createdAt).toLocaleDateString('id-ID')}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => setDetailOrder(o)} className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-xs font-bold text-gray-400 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500 transition-colors">Detail</button>
                        <button onClick={() => { setStatusModal(o); setNewStatus(o.orderStatus); }} className="w-9 h-9 flex items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all active:scale-90" title="Update Status">✏️</button>
                        <button onClick={() => setDelConfirm(o)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all active:scale-90" title="Hapus">🗑️</button>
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
      <Modal open={!!detailOrder} onClose={() => setDetailOrder(null)} title="📦 Detail Pesanan" maxWidth="max-w-2xl">
        {detailOrder && (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-gray-700/50 p-5 rounded-2xl border border-slate-100 dark:border-gray-600">
              {[
                { label: 'ID Pesanan', value: <span className="font-mono text-sm">{detailOrder.orderId}</span> },
                { label: 'Pelanggan', value: `${detailOrder.customer?.name ?? '—'} (${detailOrder.customer?.email ?? ''})` },
                { label: 'Alamat', value: detailOrder.shippingAddress },
                { label: 'Ongkir', value: fmt(Number(detailOrder.shippingCost)) },
                { label: 'Total', value: <strong className="text-green-600 dark:text-green-400 text-lg">{fmt(Number(detailOrder.totalPrice))}</strong> },
                { label: 'Status', value: <StatusBadge status={detailOrder.orderStatus} /> },
                { label: 'Pembayaran', value: detailOrder.payment ? <StatusBadge status={detailOrder.payment.paymentStatus} /> : '—' },
              ].map(row => (
                <div key={row.label} className="flex gap-4 items-start mb-3 last:mb-0">
                  <span className="w-36 flex-shrink-0 text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pt-1">{row.label}</span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{row.value}</span>
                </div>
              ))}
            </div>

            {detailOrder.orderItems && detailOrder.orderItems.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 ml-1">Item Pesanan</p>
                <div className="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-gray-50 dark:bg-gray-700/50"><th className="px-4 py-3 text-left text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Produk</th><th className="px-4 py-3 text-left text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Qty</th><th className="px-4 py-3 text-left text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Harga</th></tr></thead>
                    <tbody>{detailOrder.orderItems.map(item => <tr key={item.orderItemId} className="border-t border-gray-50 dark:border-gray-700 bg-white dark:bg-gray-800"><td className="px-4 py-3 font-bold dark:text-white">{item.product?.productName ?? '—'}</td><td className="px-4 py-3 text-slate-500 dark:text-slate-400">{item.quantity}</td><td className="px-4 py-3 font-black text-green-700 dark:text-green-400">{fmt(Number(item.price))}</td></tr>)}</tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Status Update Modal */}
      <Modal open={!!statusModal} onClose={() => setStatusModal(null)} title="✏️ Update Status Pesanan" maxWidth="max-w-sm">
        {statusModal && (
          <div>
            <p className="text-sm text-gray-400 dark:text-gray-400 mb-5">Pesanan dari <strong className="text-slate-900 dark:text-white">{statusModal.customer?.name}</strong></p>
            <div className="mb-6"><label className={labelCls}>Status Baru</label><select className={inputCls} value={newStatus} onChange={e => setNewStatus(e.target.value as OrderStatus)}>{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            <div className="flex gap-3 justify-end pt-4 border-t border-gray-100 dark:border-gray-700">
              <button onClick={() => setStatusModal(null)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">Batal</button>
              <button onClick={handleUpdateStatus} disabled={saving} className="px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-black hover:bg-green-700 shadow-lg shadow-green-100 dark:shadow-green-900/20 transition-all active:scale-95 disabled:opacity-50">{saving ? 'Menyimpan...' : 'Perbarui Status'}</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      {delConfirm && (
        <ConfirmDialog
          message={`Apakah Anda yakin ingin menghapus pesanan dari "${delConfirm.customer?.name}"? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={handleDelete}
          onCancel={() => setDelConfirm(null)}
        />
      )}
    </>
  );
}
